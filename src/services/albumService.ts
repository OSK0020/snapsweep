import * as MediaLibrary from 'expo-media-library';
import { Platform } from 'react-native';
import { PhotoAsset } from '../types/photo';

export type AlbumCategory = 'camera' | 'screenshots' | 'social' | 'favorites' | 'custom';

export interface CategorizedAlbum {
  id: string;
  title: string;
  assetCount: number;
  category: AlbumCategory;
  categoryLabel: string;
  categoryIcon: string;
  coverUri?: string;
}

export async function fetchDeviceAlbums(): Promise<CategorizedAlbum[]> {
  if (Platform.OS === 'web') {
    return getSampleWebAlbums();
  }

  try {
    const albums = await MediaLibrary.getAlbumsAsync({ includeSmartAlbums: true });
    const categorizedList: CategorizedAlbum[] = [];

    for (const album of albums) {
      if (album.assetCount === 0) continue;

      const categoryInfo = getAlbumCategoryInfo(album.title);

      // Fetch cover photo thumbnail for album
      const assetsResult = await MediaLibrary.getAssetsAsync({
        album: album.id,
        first: 1,
        mediaType: [MediaLibrary.MediaType.photo, MediaLibrary.MediaType.video],
      });

      const coverUri = assetsResult.assets[0]?.uri;

      categorizedList.push({
        id: album.id,
        title: album.title,
        assetCount: album.assetCount,
        category: categoryInfo.category,
        categoryLabel: categoryInfo.label,
        categoryIcon: categoryInfo.icon,
        coverUri,
      });
    }

    if (categorizedList.length === 0) {
      return getSampleWebAlbums();
    }

    return categorizedList;
  } catch (err) {
    console.warn('Failed to fetch device albums:', err);
    return getSampleWebAlbums();
  }
}

export function getAlbumCategoryInfo(title: string): {
  category: AlbumCategory;
  label: string;
  icon: string;
} {
  const lower = title.toLowerCase();

  if (lower.includes('recents') || lower.includes('camera') || lower.includes('dcim')) {
    return { category: 'camera', label: 'Camera & Recents', icon: '📷' };
  }
  if (lower.includes('screenshot') || lower.includes('captures')) {
    return { category: 'screenshots', label: 'Screenshots', icon: '📱' };
  }
  if (
    lower.includes('whatsapp') ||
    lower.includes('telegram') ||
    lower.includes('instagram') ||
    lower.includes('facebook') ||
    lower.includes('twitter')
  ) {
    return { category: 'social', label: 'Social Media', icon: '💬' };
  }
  if (lower.includes('favorite') || lower.includes('starred') || lower.includes('heart')) {
    return { category: 'favorites', label: 'Favorites', icon: '❤️' };
  }

  return { category: 'custom', label: 'User Album', icon: '📁' };
}

export async function fetchAlbumAssets(albumId: string): Promise<PhotoAsset[]> {
  if (Platform.OS === 'web') {
    return [];
  }

  try {
    const result = await MediaLibrary.getAssetsAsync({
      album: albumId,
      first: 100,
      sortBy: [MediaLibrary.SortBy.creationTime],
      mediaType: [MediaLibrary.MediaType.photo, MediaLibrary.MediaType.video],
    });

    return result.assets.map((asset) => ({
      id: asset.id,
      uri: asset.uri,
      type: asset.mediaType === MediaLibrary.MediaType.video ? 'video' : 'photo',
      width: asset.width,
      height: asset.height,
      creationDate: asset.creationTime,
      modificationDate: asset.modificationTime,
      durationSec: asset.duration ? Math.round(asset.duration) : undefined,
      fileSizeBytes: asset.mediaType === MediaLibrary.MediaType.video ? 50000000 : 3000000,
      isScreenshot: asset.filename?.toLowerCase().includes('screenshot') || false,
      isFavoriteNative: false,
      albumIds: [albumId],
    }));
  } catch (err) {
    console.warn('Failed to fetch album assets:', err);
    return [];
  }
}

function getSampleWebAlbums(): CategorizedAlbum[] {
  return [
    {
      id: 'album_camera',
      title: 'Recents',
      assetCount: 142,
      category: 'camera',
      categoryLabel: 'Camera & Recents',
      categoryIcon: '📷',
      coverUri: 'https://picsum.photos/300/300?random=101',
    },
    {
      id: 'album_screenshots',
      title: 'Screenshots',
      assetCount: 38,
      category: 'screenshots',
      categoryLabel: 'Screenshots',
      categoryIcon: '📱',
      coverUri: 'https://picsum.photos/300/300?random=102',
    },
    {
      id: 'album_social',
      title: 'WhatsApp Images',
      assetCount: 89,
      category: 'social',
      categoryLabel: 'Social Media',
      categoryIcon: '💬',
      coverUri: 'https://picsum.photos/300/300?random=103',
    },
    {
      id: 'album_favs',
      title: 'Favorites',
      assetCount: 24,
      category: 'favorites',
      categoryLabel: 'Favorites',
      categoryIcon: '❤️',
      coverUri: 'https://picsum.photos/300/300?random=104',
    },
  ];
}
