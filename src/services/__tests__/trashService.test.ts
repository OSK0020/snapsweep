import { Platform } from 'react-native';
import {
  executeBatchDelete,
  formatBytes,
  resolveLazyFileSizes,
  restoreSelectedTrashItems,
  StagedTrashItem,
} from '../trashService';

const mockDb = {
  runAsync: jest.fn().mockResolvedValue({ changes: 1 }),
  getAllAsync: jest.fn().mockResolvedValue([]),
};

jest.mock('../../db/expoAdapter', () => ({
  getExpoDatabase: jest.fn().mockImplementation(() => Promise.resolve(mockDb)),
}));

jest.mock('expo-media-library/legacy', () => ({
  MediaType: { photo: 'photo', video: 'video' },
  deleteAssetsAsync: jest.fn().mockResolvedValue(true),
  getAssetInfoAsync: jest.fn().mockResolvedValue({
    localUri: 'file:///storage/emulated/0/DCIM/Camera/IMG_001.jpg',
    uri: 'content://media/external/images/media/101',
    width: 1080,
    height: 1920,
    mediaType: 'photo',
  }),
}));

describe('trashService Unit Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('formatBytes correctly formats byte sizes to KB, MB, and GB', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(500)).toBe('500 B');
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(1572864)).toBe('1.5 MB');
    expect(formatBytes(1073741824)).toBe('1 GB');
  });

  test('restoreSelectedTrashItems executes DELETE queries for selected asset IDs', async () => {
    await restoreSelectedTrashItems(['asset_1', 'asset_2']);
    expect(mockDb.runAsync).toHaveBeenCalledTimes(2);
    expect(mockDb.runAsync).toHaveBeenNthCalledWith(
      1,
      'DELETE FROM trash_queue WHERE asset_id = ?',
      ['asset_1'],
    );
    expect(mockDb.runAsync).toHaveBeenNthCalledWith(
      2,
      'DELETE FROM trash_queue WHERE asset_id = ?',
      ['asset_2'],
    );
  });

  test('executeBatchDelete processes staged items and updates daily_stats', async () => {
    const mockItems: StagedTrashItem[] = [
      {
        assetId: 'asset_1',
        addedAt: Date.now(),
        fileSizeBytes: 2000000,
        reviewed: false,
        asset: null,
      },
    ];

    const result = await executeBatchDelete(mockItems);
    expect(result.success).toBe(true);
    expect(result.succeededCount).toBe(1);
    expect(result.freedBytes).toBe(2000000);
    expect(mockDb.runAsync).toHaveBeenCalledWith('DELETE FROM trash_queue WHERE asset_id = ?', [
      'asset_1',
    ]);
  });

  test('resolveLazyFileSizes resolves Android ph:// placeholder URIs to native localUri', async () => {
    const originalOS = Platform.OS;
    Object.defineProperty(Platform, 'OS', { value: 'android', configurable: true });

    try {
      const staged: StagedTrashItem[] = [
        {
          assetId: '101',
          addedAt: Date.now(),
          fileSizeBytes: 4200000,
          reviewed: false,
          asset: {
            id: '101',
            uri: 'ph://101',
            type: 'photo',
            width: 1080,
            height: 1920,
            creationDate: Date.now(),
            modificationDate: Date.now(),
            fileSizeBytes: 4200000,
            isScreenshot: false,
            isFavoriteNative: false,
            albumIds: [],
          },
        },
      ];

      const resolved = await resolveLazyFileSizes(staged);
      expect(resolved[0].asset?.uri).toBe('file:///storage/emulated/0/DCIM/Camera/IMG_001.jpg');
    } finally {
      Object.defineProperty(Platform, 'OS', { value: originalOS, configurable: true });
    }
  });
});
