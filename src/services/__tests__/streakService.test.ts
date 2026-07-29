import { calculateStreakState } from '../streakService';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// Mock getExpoDatabase for unit testing
jest.mock('../../db/expoAdapter', () => ({
  getExpoDatabase: jest.fn().mockResolvedValue({
    getAllAsync: jest.fn().mockResolvedValue([
      {
        date: new Date().toISOString().split('T')[0],
        swipes_count: 12,
        kept_count: 8,
        trashed_count: 4,
        favorited_count: 1,
        bytes_freed: 10000000,
        streak_day: 1,
      },
    ]),
    getFirstAsync: jest.fn().mockResolvedValue(null),
    runAsync: jest.fn().mockResolvedValue({ changes: 1 }),
  }),
}));

describe('streakService Unit Tests', () => {
  test('calculateStreakState accurately evaluates today completion and streak count', async () => {
    const state = await calculateStreakState(10);

    expect(state.todaySwipes).toBe(12);
    expect(state.todayCompleted).toBe(true);
    expect(state.currentStreak).toBeGreaterThanOrEqual(1);
    expect(state.last7Days.length).toBe(7);
  });
});
