import { useSwipeStore } from '../useSwipeStore';
import { PhotoAsset } from '../../types/photo';

// Mock getExpoDatabase for unit test execution
jest.mock('../../db/expoAdapter', () => ({
  getExpoDatabase: jest.fn().mockResolvedValue({
    runAsync: jest.fn().mockResolvedValue({ changes: 1 }),
    getFirstAsync: jest.fn().mockResolvedValue(null),
    getAllAsync: jest.fn().mockResolvedValue([]),
  }),
}));

describe('useSwipeStore Unit Tests', () => {
  const sampleAssets: PhotoAsset[] = [
    {
      id: 'photo_1',
      uri: 'file:///photo_1.jpg',
      type: 'photo',
      width: 1080,
      height: 1920,
      creationDate: 1700000000,
      modificationDate: 1700000000,
      fileSizeBytes: 2000000,
      isScreenshot: false,
      isFavoriteNative: false,
      albumIds: [],
    },
    {
      id: 'photo_2',
      uri: 'file:///photo_2.jpg',
      type: 'photo',
      width: 1080,
      height: 1920,
      creationDate: 1700000010,
      modificationDate: 1700000010,
      fileSizeBytes: 2500000,
      isScreenshot: true,
      isFavoriteNative: false,
      albumIds: [],
    },
  ];

  beforeEach(() => {
    useSwipeStore.getState().resetStack();
    useSwipeStore.getState().setAssets(sampleAssets);
  });

  test('initializes store with provided assets', () => {
    const state = useSwipeStore.getState();
    expect(state.rawAssets.length).toBe(2);
    expect(state.currentIndex).toBe(0);
  });

  test('swipeRight advances stack index and increments kept count', async () => {
    const asset = sampleAssets[0];
    await useSwipeStore.getState().swipeRight(asset);

    const state = useSwipeStore.getState();
    expect(state.currentIndex).toBe(1);
    expect(state.stats.kept).toBe(1);
    expect(state.history.length).toBe(1);
  });

  test('swipeLeft advances stack index and increments trashed count', async () => {
    const asset = sampleAssets[0];
    await useSwipeStore.getState().swipeLeft(asset);

    const state = useSwipeStore.getState();
    expect(state.currentIndex).toBe(1);
    expect(state.stats.trashed).toBe(1);
    expect(state.history.length).toBe(1);
  });

  test('undo reverses previous swipe action', async () => {
    const asset = sampleAssets[0];
    await useSwipeStore.getState().swipeRight(asset);
    expect(useSwipeStore.getState().currentIndex).toBe(1);

    await useSwipeStore.getState().undo();
    const state = useSwipeStore.getState();
    expect(state.currentIndex).toBe(0);
    expect(state.stats.kept).toBe(0);
    expect(state.history.length).toBe(0);
  });
});
