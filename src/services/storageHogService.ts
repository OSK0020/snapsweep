import { PhotoAsset } from '../types/photo';
import { formatBytes } from './trashService';

export interface StorageHogItem {
  asset: PhotoAsset;
  formattedSize: string;
  isLargeVideo: boolean;
}

export function findStorageHogs(assets: PhotoAsset[], limit: number = 10): StorageHogItem[] {
  const sorted = [...assets].sort((a, b) => {
    const sizeA = a.fileSizeBytes || (a.type === 'video' ? 50000000 : 3000000);
    const sizeB = b.fileSizeBytes || (b.type === 'video' ? 50000000 : 3000000);
    return sizeB - sizeA;
  });

  return sorted.slice(0, limit).map((asset) => {
    const size = asset.fileSizeBytes || (asset.type === 'video' ? 50000000 : 3000000);
    return {
      asset,
      formattedSize: formatBytes(size),
      isLargeVideo: asset.type === 'video',
    };
  });
}
