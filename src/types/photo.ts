export type AssetType = 'photo' | 'video';
export type SwipeActionType = 'keep' | 'trash' | 'favorite' | 'skip';

export interface PhotoAsset {
  id: string; // expo-media-library asset id
  uri: string;
  type: AssetType;
  width: number;
  height: number;
  durationSec?: number;
  creationDate: number; // epoch ms
  modificationDate: number; // epoch ms
  fileSizeBytes: number | null; // resolved lazily
  isScreenshot: boolean;
  isFavoriteNative: boolean;
  albumIds: string[];
  perceptualHash?: string;
  isNetworkAsset?: boolean;
}

export interface PaginatedAssetsResult {
  assets: PhotoAsset[];
  endCursor: string | null;
  hasNextPage: boolean;
  totalCount: number;
}
