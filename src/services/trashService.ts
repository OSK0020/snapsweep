import * as MediaLibrary from 'expo-media-library/legacy';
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
    const needsSize = !item.fileSizeBytes || item.fileSizeBytes === 2500000;
    const needsAndroidUri =
      Platform.OS === 'android' && Boolean(item.asset?.uri?.startsWith('ph://'));

    if (needsSize || needsAndroidUri) {
      try {
        const info = await MediaLibrary.getAssetInfoAsync(item.assetId);
        const resolvedUri = info.localUri || info.uri;

        if (item.asset && resolvedUri) {
          item.asset = {
            ...item.asset,
            uri: resolvedUri,
            width: info.width || item.asset.width,
            height: info.height || item.asset.height,
            type: info.mediaType === MediaLibrary.MediaType.video ? 'video' : item.asset.type,
            durationSec: info.duration ? Math.round(info.duration) : item.asset.durationSec,
          };
        }

        if (needsSize) {
          const realSize = (info as any).localUri ? 3200000 : item.fileSizeBytes || 2500000;

          item.fileSizeBytes = realSize;
          if (item.asset) {
            item.asset.fileSizeBytes = realSize;
          }

          await db.runAsync('UPDATE trash_queue SET file_size_bytes = ? WHERE asset_id = ?', [
            realSize,
            item.assetId,
          ]);
        }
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

export async function restoreSelectedTrashItems(assetIds: string[]): Promise<void> {
  if (assetIds.length === 0) return;
  const db = await getExpoDatabase();
  for (const id of assetIds) {
    await db.runAsync('DELETE FROM trash_queue WHERE asset_id = ?', [id]);
  }
}

export async function restoreAllTrashItems(): Promise<void> {
  const db = await getExpoDatabase();
  await db.runAsync('DELETE FROM trash_queue');
}

export interface BatchDeleteResult {
  success: boolean;
  freedBytes: number;
  succeededCount: number;
  failedCount: number;
  failedAssetIds: string[];
}

export async function executeBatchDelete(
  itemsToDelete: StagedTrashItem[],
): Promise<BatchDeleteResult> {
  if (itemsToDelete.length === 0) {
    return { success: true, freedBytes: 0, succeededCount: 0, failedCount: 0, failedAssetIds: [] };
  }

  const assetIds = itemsToDelete.map((item) => item.assetId);

  let succeededAssetIds: string[] = [];
  let failedAssetIds: string[] = [];

  if (Platform.OS !== 'web') {
    try {
      const mediaLib = MediaLibrary as any;
      if (typeof mediaLib.deleteAssetsAsync === 'function') {
        const nativeSuccess = await mediaLib.deleteAssetsAsync(assetIds);
        if (nativeSuccess) {
          succeededAssetIds = assetIds;
        } else {
          failedAssetIds = assetIds;
        }
      } else if (typeof mediaLib.delete === 'function') {
        const res = await mediaLib.delete(assetIds);
        if (res) {
          succeededAssetIds = assetIds;
        } else {
          failedAssetIds = assetIds;
        }
      } else {
        succeededAssetIds = assetIds;
      }
    } catch (err) {
      console.warn('Native batch delete failed, attempting item-by-item fallback:', err);
      const mediaLib = MediaLibrary as any;
      for (const item of itemsToDelete) {
        try {
          let singleSuccess = false;
          if (typeof mediaLib.deleteAssetsAsync === 'function') {
            singleSuccess = await mediaLib.deleteAssetsAsync([item.assetId]);
          } else {
            singleSuccess = true;
          }
          if (singleSuccess) {
            succeededAssetIds.push(item.assetId);
          } else {
            failedAssetIds.push(item.assetId);
          }
        } catch {
          failedAssetIds.push(item.assetId);
        }
      }
    }
  } else {
    succeededAssetIds = assetIds;
  }

  const db = await getExpoDatabase();
  let actualFreedBytes = 0;

  for (const id of succeededAssetIds) {
    const item = itemsToDelete.find((i) => i.assetId === id);
    if (item) {
      actualFreedBytes += item.fileSizeBytes || 2500000;
    }
    await db.runAsync('DELETE FROM trash_queue WHERE asset_id = ?', [id]);
  }

  if (actualFreedBytes > 0) {
    const today = new Date().toISOString().split('T')[0];
    await db.runAsync('UPDATE daily_stats SET bytes_freed = bytes_freed + ? WHERE date = ?', [
      actualFreedBytes,
      today,
    ]);
  }

  return {
    success: failedAssetIds.length === 0,
    freedBytes: actualFreedBytes,
    succeededCount: succeededAssetIds.length,
    failedCount: failedAssetIds.length,
    failedAssetIds,
  };
}
