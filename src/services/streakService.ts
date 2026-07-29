import AsyncStorage from '@react-native-async-storage/async-storage';
import { getExpoDatabase } from '../db/expoAdapter';
import { DailyStatRow } from '../db/schema';
import { formatBytes } from './trashService';

const DAILY_GOAL_KEY = '@photo-declutter/daily-goal';

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  freezesRemaining: number;
  freezeUsedThisWeek: boolean;
  todaySwipes: number;
  dailyGoal: number;
  todayCompleted: boolean;
  last7Days: { date: string; swipes: number; kept: number; trashed: number; goalMet: boolean }[];
}

export interface LifetimeTotals {
  totalSwipes: number;
  totalKept: number;
  totalTrashed: number;
  totalFavorited: number;
  totalBytesFreed: number;
  formattedBytesFreed: string;
}

export async function calculateStreakState(dailyGoal?: number): Promise<StreakState> {
  let targetGoal = dailyGoal;
  if (!targetGoal) {
    try {
      const stored = await AsyncStorage.getItem(DAILY_GOAL_KEY);
      if (stored) {
        const parsed = parseInt(stored, 10);
        if (!isNaN(parsed) && parsed > 0) targetGoal = parsed;
      }
    } catch (err) {
      console.warn('Failed to read daily goal from AsyncStorage:', err);
    }
  }
  const effectiveGoal = targetGoal || 10;

  const db = await getExpoDatabase();
  const rows = await db.getAllAsync<DailyStatRow>('SELECT * FROM daily_stats ORDER BY date DESC');

  const dateMap = new Map<string, DailyStatRow>();
  rows.forEach((r) => dateMap.set(r.date, r));

  const todayStr = new Date().toISOString().split('T')[0];
  const todayRow = dateMap.get(todayStr);
  const todaySwipes = todayRow ? todayRow.swipes_count : 0;
  const todayCompleted = todaySwipes >= effectiveGoal;

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  let freezeUsedThisWeek = false;

  // Check last 30 consecutive calendar days
  const now = new Date();
  for (let i = 0; i < 30; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateKey = d.toISOString().split('T')[0];

    const row = dateMap.get(dateKey);
    const swipes = row ? row.swipes_count : 0;

    if (swipes >= effectiveGoal) {
      tempStreak++;
      if (i === 0 || currentStreak === i) {
        currentStreak = tempStreak;
      }
    } else if (i === 0) {
      // Today not completed yet, check yesterday
      continue;
    } else if (!freezeUsedThisWeek && i <= 7) {
      // Streak freeze applied for 1 missed day
      freezeUsedThisWeek = true;
      tempStreak++;
      if (currentStreak === i - 1) {
        currentStreak = tempStreak;
      }
    } else {
      break;
    }

    if (tempStreak > longestStreak) {
      longestStreak = tempStreak;
    }
  }

  const computedLongest = Math.max(longestStreak, currentStreak);
  const freezesAvailable = freezeUsedThisWeek ? 0 : 1;

  // Persist / sync streak state into SQLite user_streak table
  try {
    const existingStreak = await db.getFirstAsync<any>('SELECT * FROM user_streak WHERE id = 1');
    if (existingStreak) {
      await db.runAsync(
        'UPDATE user_streak SET current_streak = ?, longest_streak = ?, last_active_date = ?, freezes_available = ? WHERE id = 1',
        [currentStreak, computedLongest, todayStr, freezesAvailable],
      );
    } else {
      await db.runAsync(
        'INSERT INTO user_streak (id, current_streak, longest_streak, last_active_date, freezes_available) VALUES (1, ?, ?, ?, ?)',
        [currentStreak, computedLongest, todayStr, freezesAvailable],
      );
    }
  } catch (err) {
    console.warn('Failed to sync user_streak table in SQLite:', err);
  }

  // Generate last 7 days history array
  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateKey = d.toISOString().split('T')[0];
    const row = dateMap.get(dateKey);

    last7Days.push({
      date: dateKey,
      swipes: row ? row.swipes_count : 0,
      kept: row ? row.kept_count : 0,
      trashed: row ? row.trashed_count : 0,
      goalMet: (row ? row.swipes_count : 0) >= effectiveGoal,
    });
  }

  return {
    currentStreak,
    longestStreak: computedLongest,
    freezesRemaining: freezesAvailable,
    freezeUsedThisWeek,
    todaySwipes,
    dailyGoal: effectiveGoal,
    todayCompleted,
    last7Days,
  };
}

export async function getLifetimeTotals(): Promise<LifetimeTotals> {
  const db = await getExpoDatabase();
  const rows = await db.getAllAsync<DailyStatRow>('SELECT * FROM daily_stats');

  let totalSwipes = 0;
  let totalKept = 0;
  let totalTrashed = 0;
  let totalFavorited = 0;
  let totalBytesFreed = 0;

  rows.forEach((r) => {
    totalSwipes += r.swipes_count || 0;
    totalKept += r.kept_count || 0;
    totalTrashed += r.trashed_count || 0;
    totalFavorited += r.favorited_count || 0;
    totalBytesFreed += r.bytes_freed || 0;
  });

  return {
    totalSwipes,
    totalKept,
    totalTrashed,
    totalFavorited,
    totalBytesFreed,
    formattedBytesFreed: formatBytes(totalBytesFreed),
  };
}
