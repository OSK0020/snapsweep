import AsyncStorage from '@react-native-async-storage/async-storage';
import { groupPhotosByMonth } from '../calendarService';
import { calculateStreakState } from '../streakService';
import { PhotoAsset } from '../../types/photo';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const todayStr = new Date().toISOString().split('T')[0];
const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];

const mockDbStore = {
  swipe_actions: [] as any[],
  user_streak: null as any,
  daily_stats: [
    {
      date: todayStr,
      swipes_count: 5,
      kept_count: 3,
      trashed_count: 2,
      favorited_count: 0,
      bytes_freed: 5000000,
      streak_day: 1,
    },
    {
      date: yesterdayStr,
      swipes_count: 10,
      kept_count: 6,
      trashed_count: 4,
      favorited_count: 0,
      bytes_freed: 8000000,
      streak_day: 1,
    },
  ],
};

jest.mock('../../db/expoAdapter', () => ({
  getExpoDatabase: jest.fn().mockResolvedValue({
    getAllAsync: jest.fn().mockImplementation((sql: string) => {
      if (sql.includes('swipe_actions')) {
        return Promise.resolve(mockDbStore.swipe_actions);
      }
      if (sql.includes('daily_stats')) {
        return Promise.resolve(mockDbStore.daily_stats);
      }
      return Promise.resolve([]);
    }),
    getFirstAsync: jest.fn().mockImplementation((sql: string) => {
      if (sql.includes('user_streak')) {
        return Promise.resolve(mockDbStore.user_streak);
      }
      return Promise.resolve(null);
    }),
    runAsync: jest.fn().mockImplementation((sql: string, params: any[]) => {
      if (sql.includes('user_streak')) {
        mockDbStore.user_streak = {
          id: 1,
          current_streak: params[0],
          longest_streak: params[1],
          last_active_date: params[2],
          freezes_available: params[3],
        };
      }
      return Promise.resolve({ changes: 1 });
    }),
  }),
}));

describe('Phase 2 End-to-End Integration Verification', () => {
  beforeEach(async () => {
    mockDbStore.swipe_actions = [];
    mockDbStore.user_streak = null;
    await AsyncStorage.clear();
  });

  it('1. Verifies groupPhotosByMonth calculates 0% decluttered before any swiping', async () => {
    const assets: PhotoAsset[] = [
      {
        id: 'asset_101',
        uri: 'file:///photo1.jpg',
        type: 'photo',
        width: 1000,
        height: 1000,
        creationDate: Date.now(),
        modificationDate: Date.now(),
        fileSizeBytes: 2000000,
        isScreenshot: false,
        isFavoriteNative: false,
        albumIds: [],
      },
    ];

    const groups = await groupPhotosByMonth(assets);
    expect(groups.length).toBe(1);
    expect(groups[0].reviewedCount).toBe(0);
    expect(groups[0].percentDecluttered).toBe(0);
  });

  it('2. Verifies groupPhotosByMonth reflects swiped assets from SQLite in reviewedCount and percentDecluttered', async () => {
    mockDbStore.swipe_actions = [{ asset_id: 'asset_101' }];

    const assets: PhotoAsset[] = [
      {
        id: 'asset_101',
        uri: 'file:///photo1.jpg',
        type: 'photo',
        width: 1000,
        height: 1000,
        creationDate: Date.now(),
        modificationDate: Date.now(),
        fileSizeBytes: 2000000,
        isScreenshot: false,
        isFavoriteNative: false,
        albumIds: [],
      },
      {
        id: 'asset_102',
        uri: 'file:///photo2.jpg',
        type: 'photo',
        width: 1000,
        height: 1000,
        creationDate: Date.now(),
        modificationDate: Date.now(),
        fileSizeBytes: 3000000,
        isScreenshot: false,
        isFavoriteNative: false,
        albumIds: [],
      },
    ];

    const groups = await groupPhotosByMonth(assets);
    expect(groups[0].reviewedCount).toBe(1);
    expect(groups[0].percentDecluttered).toBe(50);
  });

  it('3. Verifies streak calculation dynamically reads target goal from AsyncStorage', async () => {
    // Set daily goal target to 5 in AsyncStorage
    await AsyncStorage.setItem('@photo-declutter/daily-goal', '5');

    const streakState = await calculateStreakState();
    expect(streakState.dailyGoal).toBe(5);
    expect(streakState.todaySwipes).toBe(5);
    expect(streakState.todayCompleted).toBe(true);
  });

  it('4. Verifies streak state syncs user_streak table in SQLite and consumes freeze on missed day', async () => {
    const streakState = await calculateStreakState(5);
    expect(mockDbStore.user_streak).not.toBeNull();
    expect(mockDbStore.user_streak.current_streak).toBe(2);
    // Freeze consumed for 2 days ago (which had no swipes)
    expect(streakState.freezeUsedThisWeek).toBe(true);
    expect(mockDbStore.user_streak.freezes_available).toBe(0);
  });
});
