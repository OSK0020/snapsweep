import { PhotoAsset } from '../types/photo';

export type FilterType =
  | 'all'
  | 'screenshots'
  | 'large_videos'
  | 'on_this_day'
  | 'favorites'
  | `month:${string}`
  | `album:${string}`;

export function filterAssets(assets: PhotoAsset[], filter: FilterType): PhotoAsset[] {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentDate = now.getDate();
  const currentYear = now.getFullYear();

  return assets.filter((asset) => {
    if (filter.startsWith('month:')) {
      const targetYearMonth = filter.replace('month:', ''); // "2026-07"
      const d = new Date(asset.creationDate);
      if (isNaN(d.getTime())) return false;
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      return `${y}-${m}` === targetYearMonth;
    }

    if (filter.startsWith('album:')) {
      const targetAlbumId = filter.replace('album:', '');
      return asset.albumIds?.includes(targetAlbumId);
    }

    switch (filter) {
      case 'screenshots':
        return asset.isScreenshot;

      case 'large_videos':
        return (
          asset.type === 'video' &&
          ((asset.fileSizeBytes && asset.fileSizeBytes >= 100 * 1024 * 1024) ||
            (asset.durationSec && asset.durationSec >= 60))
        );

      case 'on_this_day': {
        const d = new Date(asset.creationDate);
        return (
          d.getMonth() === currentMonth &&
          d.getDate() === currentDate &&
          d.getFullYear() < currentYear
        );
      }

      case 'favorites':
        return asset.isFavoriteNative;

      case 'all':
      default:
        return true;
    }
  });
}
