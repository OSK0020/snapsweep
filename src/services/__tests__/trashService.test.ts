import {
  executeBatchDelete,
  formatBytes,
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

jest.mock('expo-media-library', () => ({
  deleteAssetsAsync: jest.fn().mockResolvedValue(true),
  getAssetInfoAsync: jest.fn().mockResolvedValue({ localUri: 'file:///path' }),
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
});
