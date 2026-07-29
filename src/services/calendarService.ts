import { getExpoDatabase } from '../db/expoAdapter';
import { SwipeActionRow } from '../db/schema';
import { PhotoAsset } from '../types/photo';
import { formatBytes } from './trashService';

export interface MonthPhotoGroup {
  yearMonth: string; // "2026-07"
  displayMonth: string; // "July 2026"
  year: number;
  monthName: string;
  totalAssets: number;
  totalSizeBytes: number;
  formattedSize: string;
  reviewedCount: number;
  percentDecluttered: number;
  coverUri?: string;
  assets: PhotoAsset[];
}

export async function groupPhotosByMonth(assets: PhotoAsset[]): Promise<MonthPhotoGroup[]> {
  let reviewedSet = new Set<string>();
  try {
    const db = await getExpoDatabase();
    const reviewedRows = await db.getAllAsync<SwipeActionRow>(
      'SELECT DISTINCT asset_id FROM swipe_actions WHERE undone = 0',
    );
    reviewedSet = new Set(reviewedRows.map((r) => r.asset_id));
  } catch (err) {
    console.warn('Failed to query swipe_actions for calendar analytics:', err);
  }

  const map = new Map<string, PhotoAsset[]>();

  assets.forEach((asset) => {
    const d = new Date(asset.creationDate);
    if (isNaN(d.getTime())) return;

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const key = `${year}-${month}`;

    if (!map.has(key)) {
      map.set(key, []);
    }
    map.get(key)!.push(asset);
  });

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const result: MonthPhotoGroup[] = [];

  map.forEach((monthAssets, key) => {
    const [yearStr, monthStr] = key.split('-');
    const year = parseInt(yearStr, 10);
    const monthIdx = parseInt(monthStr, 10) - 1;
    const monthName = monthNames[monthIdx] || 'Month';

    const totalSizeBytes = monthAssets.reduce((sum, a) => sum + (a.fileSizeBytes || 2500000), 0);
    const coverUri = monthAssets[0]?.uri;

    const reviewedCount = monthAssets.filter((a) => reviewedSet.has(a.id)).length;
    const percentDecluttered =
      monthAssets.length > 0
        ? Math.min(100, Math.round((reviewedCount / monthAssets.length) * 100))
        : 0;

    result.push({
      yearMonth: key,
      displayMonth: `${monthName} ${year}`,
      year,
      monthName,
      totalAssets: monthAssets.length,
      totalSizeBytes,
      formattedSize: formatBytes(totalSizeBytes),
      reviewedCount,
      percentDecluttered,
      coverUri,
      assets: monthAssets,
    });
  });

  // Sort months descending (newest month first)
  return result.sort((a, b) => b.yearMonth.localeCompare(a.yearMonth));
}
