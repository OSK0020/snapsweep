import * as MediaLibrary from 'expo-media-library/legacy';
import { isScreenshotHeuristic, mapMediaAsset } from '../mediaLibrary';

describe('MediaLibrary Service Unit Tests', () => {
  test('isScreenshotHeuristic correctly identifies screenshot filenames and subtypes', () => {
    const mockAsset1 = {
      id: '1',
      filename: 'Screenshot_20260728.png',
      uri: 'file:///storage/emulated/0/DCIM/Screenshots/1.png',
      mediaType: MediaLibrary.MediaType.photo,
      width: 1080,
      height: 1920,
      creationTime: 1700000000,
      modificationTime: 1700000000,
      duration: 0,
    } as unknown as MediaLibrary.Asset;

    const mockAsset2 = {
      id: '2',
      filename: 'IMG_20260728_1234.jpg',
      uri: 'file:///storage/emulated/0/DCIM/Camera/IMG_20260728.jpg',
      mediaType: MediaLibrary.MediaType.photo,
      width: 4000,
      height: 3000,
      creationTime: 1700000000,
      modificationTime: 1700000000,
      duration: 0,
    } as unknown as MediaLibrary.Asset;

    expect(isScreenshotHeuristic(mockAsset1)).toBe(true);
    expect(isScreenshotHeuristic(mockAsset2)).toBe(false);
  });

  test('mapMediaAsset correctly maps MediaLibrary asset to PhotoAsset domain object', () => {
    const mockAsset = {
      id: 'asset_99',
      uri: 'ph://asset_99',
      mediaType: MediaLibrary.MediaType.video,
      width: 1920,
      height: 1080,
      duration: 45.2,
      creationTime: 1700000500,
      modificationTime: 1700000500,
      filename: 'video_sample.mp4',
    } as unknown as MediaLibrary.Asset;

    const mapped = mapMediaAsset(mockAsset);

    expect(mapped.id).toBe('asset_99');
    expect(mapped.type).toBe('video');
    expect(mapped.durationSec).toBe(45);
    expect(mapped.width).toBe(1920);
    expect(mapped.height).toBe(1080);
    expect(mapped.fileSizeBytes).toBeNull();
  });
});
