export interface SwipeActionRow {
  id: string;
  asset_id: string;
  action: 'keep' | 'trash' | 'favorite' | 'skip';
  session_id: string;
  timestamp: number;
  undone: number;
}

export interface TrashQueueRow {
  asset_id: string;
  added_at: number;
  file_size_bytes: number;
  reviewed: number;
}

export interface DuplicateGroupRow {
  group_id: string;
  asset_ids: string;
  similarity_score: number;
  representative_asset_id: string;
  resolved: number;
}

export interface DailyStatRow {
  date: string;
  swipes_count: number;
  kept_count: number;
  trashed_count: number;
  favorited_count: number;
  bytes_freed: number;
  streak_day: number;
}

export interface UserStreakRow {
  id: number;
  current_streak: number;
  longest_streak: number;
  last_active_date: string | null;
  freezes_available: number;
}

export interface HashCacheRow {
  asset_id: string;
  perceptual_hash: string;
  computed_at: number;
}

export interface DatabaseAdapter {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, params?: any[]): Promise<{ lastInsertRowId?: number; changes?: number }>;
  getFirstAsync<T>(sql: string, params?: any[]): Promise<T | null>;
  getAllAsync<T>(sql: string, params?: any[]): Promise<T[]>;
}

export const CREATE_TABLES_SQL = `
CREATE TABLE IF NOT EXISTS swipe_actions (
  id TEXT PRIMARY KEY,
  asset_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK(action IN ('keep','trash','favorite','skip')),
  session_id TEXT NOT NULL,
  timestamp INTEGER NOT NULL,
  undone INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_swipe_asset ON swipe_actions(asset_id);

CREATE TABLE IF NOT EXISTS trash_queue (
  asset_id TEXT PRIMARY KEY,
  added_at INTEGER NOT NULL,
  file_size_bytes INTEGER NOT NULL,
  reviewed INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS duplicate_groups (
  group_id TEXT PRIMARY KEY,
  asset_ids TEXT NOT NULL,
  similarity_score REAL NOT NULL,
  representative_asset_id TEXT NOT NULL,
  resolved INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS daily_stats (
  date TEXT PRIMARY KEY,
  swipes_count INTEGER NOT NULL DEFAULT 0,
  kept_count INTEGER NOT NULL DEFAULT 0,
  trashed_count INTEGER NOT NULL DEFAULT 0,
  favorited_count INTEGER NOT NULL DEFAULT 0,
  bytes_freed INTEGER NOT NULL DEFAULT 0,
  streak_day INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS user_streak (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  last_active_date TEXT,
  freezes_available INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS hash_cache (
  asset_id TEXT PRIMARY KEY,
  perceptual_hash TEXT NOT NULL,
  computed_at INTEGER NOT NULL
);
`;

export async function initializeSchema(db: DatabaseAdapter): Promise<void> {
  await db.execAsync(CREATE_TABLES_SQL);
}
