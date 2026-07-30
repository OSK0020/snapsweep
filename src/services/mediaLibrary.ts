import * as MediaLibrary from 'expo-media-library';
import { Platform } from 'react-native';
import { PaginatedAssetsResult, PhotoAsset } from '../types/photo';

export function isScreenshotHeuristic(asset: MediaLibrary.Asset): boolean {
  if (Platform.OS === 'ios' && asset.mediaSubtypes) {
    return asset.mediaSubtypes.includes('screenshot');
  }
  const nameOrUri = (asset.filename || asset.uri || '').toLowerCase();
  return (
    nameOrUri.includes('screenshot') ||
    nameOrUri.includes('screenshots') ||
    nameOrUri.includes('screen_') ||
    nameOrUri.includes('screen-')
  );
}

export function mapMediaAsset(asset: MediaLibrary.Asset): PhotoAsset {
  return {
    id: asset.id,
    uri: asset.uri,
    type: asset.mediaType === MediaLibrary.MediaType.video ? 'video' : 'photo',
    width: asset.width,
    height: asset.height,
    durationSec: asset.duration ? Math.round(asset.duration) : undefined,
    creationDate: asset.creationTime || Date.now(),
    modificationDate: asset.modificationTime || Date.now(),
    fileSizeBytes: null,
    isScreenshot: isScreenshotHeuristic(asset),
    isFavoriteNative: Boolean((asset as any).isFavorite),
    albumIds: [],
    isNetworkAsset: Boolean((asset as any).isNetworkAsset),
  };
}

export async function fetchPaginatedPhotos(
  pageSize = 30,
  afterCursor?: string,
): Promise<PaginatedAssetsResult> {
  if (Platform.OS === 'web') {
    // Return sample web preview assets when running in browser / PC
    const sampleAssets: PhotoAsset[] = Array.from({ length: 12 }, (_, i) => ({
      id: `web_sample_${i + 1}`,
      uri: `https://picsum.photos/seed/${i + 100}/600/600`,
      type: i % 4 === 0 ? 'video' : 'photo',
      width: 600,
      height: 600,
      durationSec: i % 4 === 0 ? 15 : undefined,
      creationDate: Date.now() - i * 86400000,
      modificationDate: Date.now() - i * 86400000,
      fileSizeBytes: 2450000,
      isScreenshot: i === 3,
      isFavoriteNative: false,
      albumIds: [],
    }));

    return {
      assets: sampleAssets,
      endCursor: null,
      hasNextPage: false,
      totalCount: sampleAssets.length,
    };
  }

  try {
    const options: MediaLibrary.AssetsOptions = {
      first: pageSize,
      after: afterCursor,
      mediaType: [MediaLibrary.MediaType.photo, MediaLibrary.MediaType.video],
      sortBy: [[MediaLibrary.SortBy.creationTime, false]],
    };

    const result = await MediaLibrary.getAssetsAsync(options);
    const assets = result.assets.map(mapMediaAsset);

    if (assets.length === 0 && !afterCursor) {
      console.info('No device photos found or access restricted, providing sample preview assets.');
      const sampleAssets: PhotoAsset[] = Array.from({ length: 15 }, (_, i) => ({
        id: `preview_sample_${i + 1}`,
        uri: `https://picsum.photos/seed/${i + 101}/600/600`,
        type: i % 4 === 0 ? 'video' : 'photo',
        width: 600,
        height: 600,
        durationSec: i % 4 === 0 ? 15 : undefined,
        creationDate: Date.now() - i * 86400000,
        modificationDate: Date.now() - i * 86400000,
        fileSizeBytes: 2450000,
        isScreenshot: i === 3,
        isFavoriteNative: false,
        albumIds: [],
      }));

      return {
        assets: sampleAssets,
        endCursor: null,
        hasNextPage: false,
        totalCount: sampleAssets.length,
      };
    }

    return {
      assets,
      endCursor: result.endCursor,
      hasNextPage: result.hasNextPage,
      totalCount: result.totalCount,
    };
  } catch (err) {
    console.warn(
      'MediaLibrary.getAssetsAsync restricted or failed, falling back to preview assets:',
      err,
    );
    const sampleAssets: PhotoAsset[] = Array.from({ length: 15 }, (_, i) => ({
      id: `preview_sample_${i + 1}`,
      uri: `https://picsum.photos/seed/${i + 101}/600/600`,
      type: i % 4 === 0 ? 'video' : 'photo',
      width: 600,
      height: 600,
      durationSec: i % 4 === 0 ? 15 : undefined,
      creationDate: Date.now() - i * 86400000,
      modificationDate: Date.now() - i * 86400000,
      fileSizeBytes: 2450000,
      isScreenshot: i === 3,
      isFavoriteNative: false,
      albumIds: [],
    }));

    return {
      assets: sampleAssets,
      endCursor: null,
      hasNextPage: false,
      totalCount: sampleAssets.length,
    };
  }
}
