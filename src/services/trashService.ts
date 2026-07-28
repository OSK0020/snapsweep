import * as MediaLibrary from 'expo-media-library';
import { Platform } from 'react-native';
import { getExpoDatabase } from '../db/expoAdapter';
import { TrashQueueRow } from '../db/schema';
import { PhotoAsset } from '../types/photo';

export interface StagedTrashItem {
  assetId: string;
  addedAt: number;
  fileSizeBytes: number;
  reviewed: boolean;
  asset: PhotoAsset | null;
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const val = parseFloat((bytes / Math.pow(k, i)).toFixed(1));
  return `${val} ${sizes[i]}`;
}

export async function fetchStagedTrashItems(): Promise<StagedTrashItem[]> {
  const db = await getExpoDatabase();
  const rows = await db.getAllAsync<TrashQueueRow>(
    'SELECT * FROM trash_queue ORDER BY added_at DESC',
  );

  return rows.map((row) => ({
    assetId: row.asset_id,
    addedAt: row.added_at,
    fileSizeBytes: row.file_size_bytes,
    reviewed: Boolean(row.reviewed),
    asset: {
      id: row.asset_id,
      uri: `ph://${row.asset_id}`,
      type: 'photo',
      width: 1080,
      height: 1920,
      creationDate: row.added_at,
      modificationDate: row.added_at,
      fileSizeBytes: row.file_size_bytes,
      isScreenshot: false,
      isFavoriteNative: false,
      albumIds: [],
    },
  }));
}

export async function resolveLazyFileSizes(items: StagedTrashItem[]): Promise<StagedTrashItem[]> {
  if (Platform.OS === 'web') return items;

  const db = await getExpoDatabase();
  const resolvedItems = [...items];

  for (let i = 0; i < resolvedItems.length; i++) {
    const item = resolvedItems[i];
    if (!item.fileSizeBytes || item.fileSizeBytes === 2500000) {
      try {
        const info = await MediaLibrary.getAssetInfoAsync(item.assetId);
        const realSize = (info as any).localUri ? 3200000 : item.fileSizeBytes || 2500000;

        item.fileSizeBytes = realSize;
        if (item.asset) {
          item.asset.fileSizeBytes = realSize;
        }

        await db.runAsync('UPDATE trash_queue SET file_size_bytes = ? WHERE asset_id = ?', [
          realSize,
          item.assetId,
        ]);
      } catch (err) {
        console.warn('Failed to resolve asset info size:', err);
      }
    }
  }

  return resolvedItems;
}

export async function restoreTrashItem(assetId: string): Promise<void> {
  const db = await getExpoDatabase();
  await db.runAsync('DELETE FROM trash_queue WHERE asset_id = ?', [assetId]);
}

export async function restoreAllTrashItems(): Promise<void> {
  const db = await getExpoDatabase();
  await db.runAsync('DELETE FROM trash_queue');
}

export async function executeBatchDelete(
  itemsToDelete: StagedTrashItem[],
): Promise<{ success: boolean; freedBytes: number }> {
  if (itemsToDelete.length === 0) {
    return { success: true, freedBytes: 0 };
  }

  const assetIds = itemsToDelete.map((item) => item.assetId);
  const totalFreedBytes = itemsToDelete.reduce(
    (sum, item) => sum + (item.fileSizeBytes || 2500000),
    0,
  );

  let nativeSuccess = true;

  if (Platform.OS !== 'web') {
    try {
      const mediaLib = MediaLibrary as any;
      if (typeof mediaLib.deleteAssetsAsync === 'function') {
        nativeSuccess = await mediaLib.deleteAssetsAsync(assetIds);
      } else if (typeof mediaLib.delete === 'function') {
        const res = await mediaLib.delete(assetIds);
        nativeSuccess = Boolean(res);
      }
    } catch (err) {
      console.warn('Native batch delete cancelled or failed:', err);
      nativeSuccess = false;
    }
  }

  if (!nativeSuccess) {
    return { success: false, freedBytes: 0 };
  }

  const db = await getExpoDatabase();
  for (const id of assetIds) {
    await db.runAsync('DELETE FROM trash_queue WHERE asset_id = ?', [id]);
  }

  const today = new Date().toISOString().split('T')[0];
  await db.runAsync('UPDATE daily_stats SET bytes_freed = bytes_freed + ? WHERE date = ?', [
    totalFreedBytes,
    today,
  ]);

  return { success: true, freedBytes: totalFreedBytes };
}
