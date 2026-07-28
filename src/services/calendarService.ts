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

export function groupPhotosByMonth(assets: PhotoAsset[]): MonthPhotoGroup[] {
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

    // Cover URI from the first asset in the month group
    const coverUri = monthAssets[0]?.uri;

    result.push({
      yearMonth: key,
      displayMonth: `${monthName} ${year}`,
      year,
      monthName,
      totalAssets: monthAssets.length,
      totalSizeBytes,
      formattedSize: formatBytes(totalSizeBytes),
      reviewedCount: Math.round(monthAssets.length * 0.4), // Sample declutter progress
      percentDecluttered: Math.min(100, Math.round(40)),
      coverUri,
      assets: monthAssets,
    });
  });

  // Sort months descending (newest month first)
  return result.sort((a, b) => b.yearMonth.localeCompare(a.yearMonth));
}
