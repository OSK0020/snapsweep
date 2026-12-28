import * as MediaLibrary from 'expo-media-library/legacy';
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

const DIVERSE_SAMPLE_URIS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop', // Portrait Girl
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&auto=format&fit=crop', // Portrait Man
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop', // Smiling Man
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&auto=format&fit=crop', // Woman Portrait
  'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=600&auto=format&fit=crop', // Friends Group
  'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=600&auto=format&fit=crop', // Man Business
  'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=600&auto=format&fit=crop', // Cute Dog
  'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600&auto=format&fit=crop', // Cat Portrait
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&auto=format&fit=crop', // Delicious Pizza
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop', // Gourmet Food
  'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&auto=format&fit=crop', // Coffee Cup
  'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&auto=format&fit=crop', // Coding Laptop
  'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop', // Cyber Code
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&auto=format&fit=crop', // Modern House
  'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600&auto=format&fit=crop', // Sports Car
  'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=600&auto=format&fit=crop', // Concert Party
  'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=600&auto=format&fit=crop', // Tech Setup
  'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?w=600&auto=format&fit=crop', // Typing Laptop
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop', // Mountain River
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&auto=format&fit=crop', // Misty Forest
  'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&auto=format&fit=crop', // Dubai City
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop', // Tropical Beach
  'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=600&auto=format&fit=crop', // Party Night
  'https://images.unsplash.com/photo-1530521954074-e64f6810b32d?w=600&auto=format&fit=crop', // Airplane Travel
  'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=600&auto=format&fit=crop', // Desk Workspace
];

function generateDiverseSampleAssets(count = 25): PhotoAsset[] {
  return Array.from({ length: count }, (_, i) => {
    const uri = DIVERSE_SAMPLE_URIS[i % DIVERSE_SAMPLE_URIS.length];
    // Space photos 18 days apart to populate multiple distinct months across 2025 & 2026
    const dateOffsetMs = i * 18 * 86400000;
    const creationTime = Date.now() - dateOffsetMs;
    return {
      id: `diverse_sample_${i + 1}`,
      uri,
      type: i % 5 === 0 ? 'video' : 'photo',
      width: 800,
      height: 800,
      durationSec: i % 5 === 0 ? 12 : undefined,
      creationDate: creationTime,
      modificationDate: creationTime,
      fileSizeBytes: 3200000,
      isScreenshot: i === 3 || i === 11 || i === 18,
      isFavoriteNative: i % 4 === 0,
      albumIds: [],
    };
  });
}

export async function fetchPaginatedPhotos(
  pageSize = 30,
  afterCursor?: string,
): Promise<PaginatedAssetsResult> {
  if (Platform.OS === 'web') {
    const sampleAssets = generateDiverseSampleAssets(25);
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
      const sampleAssets = generateDiverseSampleAssets(25);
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
    const sampleAssets = generateDiverseSampleAssets(25);
    return {
      assets: sampleAssets,
      endCursor: null,
      hasNextPage: false,
      totalCount: sampleAssets.length,
    };
  }
}
