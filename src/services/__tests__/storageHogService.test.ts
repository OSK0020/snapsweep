import { findStorageHogs } from '../storageHogService';
import { PhotoAsset } from '../../types/photo';

describe('storageHogService Unit Tests', () => {
  const sampleAssets: PhotoAsset[] = [
    {
      id: 'small_photo',
      uri: 'file:///small.jpg',
      type: 'photo',
      width: 1080,
      height: 1920,
      creationDate: Date.now(),
      modificationDate: Date.now(),
      fileSizeBytes: 1000000, // 1 MB
      isScreenshot: false,
      isFavoriteNative: false,
      albumIds: [],
    },
    {
      id: 'huge_video',
      uri: 'file:///huge.mp4',
      type: 'video',
      width: 1920,
      height: 1080,
      creationDate: Date.now(),
      modificationDate: Date.now(),
      fileSizeBytes: 500000000, // 500 MB
      isScreenshot: false,
      isFavoriteNative: false,
      albumIds: [],
    },
  ];

  test('findStorageHogs surfaces the largest assets first', () => {
    const hogs = findStorageHogs(sampleAssets, 10);
    expect(hogs.length).toBe(2);
    expect(hogs[0].asset.id).toBe('huge_video');
    expect(hogs[0].isLargeVideo).toBe(true);
  });
});
