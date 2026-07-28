import { InMemoryDatabaseAdapter } from './inMemoryAdapter';
import {
  initializeSchema,
  SwipeActionRow,
  TrashQueueRow,
  DuplicateGroupRow,
  DailyStatRow,
  UserStreakRow,
  HashCacheRow,
} from '../schema';

describe('expo-sqlite Schema Smoke Test', () => {
  let db: InMemoryDatabaseAdapter;

  beforeEach(async () => {
    db = new InMemoryDatabaseAdapter();
    await initializeSchema(db);
  });

  test('creates all tables and performs insert/read for swipe_actions', async () => {
    const actionRow: SwipeActionRow = {
      id: 'swipe_1',
      asset_id: 'asset_100',
      action: 'trash',
      session_id: 'session_abc',
      timestamp: 1700000000,
      undone: 0,
    };

    await db.runAsync(
      `INSERT INTO swipe_actions (id, asset_id, action, session_id, timestamp, undone) VALUES (?, ?, ?, ?, ?, ?)`,
      [
        actionRow.id,
        actionRow.asset_id,
        actionRow.action,
        actionRow.session_id,
        actionRow.timestamp,
        actionRow.undone,
      ],
    );

    const fetched = await db.getFirstAsync<SwipeActionRow>(
      `SELECT * FROM swipe_actions WHERE id = ?`,
      ['swipe_1'],
    );

    expect(fetched).not.toBeNull();
    expect(fetched?.id).toBe('swipe_1');
    expect(fetched?.asset_id).toBe('asset_100');
    expect(fetched?.action).toBe('trash');
  });

  test('inserts and reads one row in trash_queue', async () => {
    const trashRow: TrashQueueRow = {
      asset_id: 'asset_100',
      added_at: 1700000005,
      file_size_bytes: 4500123,
      reviewed: 0,
    };

    await db.runAsync(
      `INSERT INTO trash_queue (asset_id, added_at, file_size_bytes, reviewed) VALUES (?, ?, ?, ?)`,
      [trashRow.asset_id, trashRow.added_at, trashRow.file_size_bytes, trashRow.reviewed],
    );

    const fetched = await db.getFirstAsync<TrashQueueRow>(
      `SELECT * FROM trash_queue WHERE asset_id = ?`,
      ['asset_100'],
    );

    expect(fetched).not.toBeNull();
    expect(fetched?.asset_id).toBe('asset_100');
    expect(fetched?.file_size_bytes).toBe(4500123);
  });

  test('inserts and reads one row in duplicate_groups', async () => {
    const dupRow: DuplicateGroupRow = {
      group_id: 'grp_1',
      asset_ids: JSON.stringify(['asset_1', 'asset_2']),
      similarity_score: 0.95,
      representative_asset_id: 'asset_1',
      resolved: 0,
    };

    await db.runAsync(
      `INSERT INTO duplicate_groups (group_id, asset_ids, similarity_score, representative_asset_id, resolved) VALUES (?, ?, ?, ?, ?)`,
      [
        dupRow.group_id,
        dupRow.asset_ids,
        dupRow.similarity_score,
        dupRow.representative_asset_id,
        dupRow.resolved,
      ],
    );

    const fetched = await db.getFirstAsync<DuplicateGroupRow>(
      `SELECT * FROM duplicate_groups WHERE group_id = ?`,
      ['grp_1'],
    );

    expect(fetched).not.toBeNull();
    expect(fetched?.group_id).toBe('grp_1');
    expect(fetched?.similarity_score).toBe(0.95);
  });

  test('inserts and reads one row in daily_stats', async () => {
    const statRow: DailyStatRow = {
      date: '2026-07-28',
      swipes_count: 25,
      kept_count: 20,
      trashed_count: 5,
      favorited_count: 2,
      bytes_freed: 10485760,
      streak_day: 1,
    };

    await db.runAsync(
      `INSERT INTO daily_stats (date, swipes_count, kept_count, trashed_count, favorited_count, bytes_freed, streak_day) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        statRow.date,
        statRow.swipes_count,
        statRow.kept_count,
        statRow.trashed_count,
        statRow.favorited_count,
        statRow.bytes_freed,
        statRow.streak_day,
      ],
    );

    const fetched = await db.getFirstAsync<DailyStatRow>(
      `SELECT * FROM daily_stats WHERE date = ?`,
      ['2026-07-28'],
    );

    expect(fetched).not.toBeNull();
    expect(fetched?.date).toBe('2026-07-28');
    expect(fetched?.swipes_count).toBe(25);
    expect(fetched?.bytes_freed).toBe(10485760);
  });

  test('inserts and reads one row in user_streak', async () => {
    const streakRow: UserStreakRow = {
      id: 1,
      current_streak: 3,
      longest_streak: 7,
      last_active_date: '2026-07-28',
      freezes_available: 1,
    };

    await db.runAsync(
      `INSERT INTO user_streak (id, current_streak, longest_streak, last_active_date, freezes_available) VALUES (?, ?, ?, ?, ?)`,
      [
        streakRow.id,
        streakRow.current_streak,
        streakRow.longest_streak,
        streakRow.last_active_date,
        streakRow.freezes_available,
      ],
    );

    const fetched = await db.getFirstAsync<UserStreakRow>(`SELECT * FROM user_streak WHERE id = 1`);

    expect(fetched).not.toBeNull();
    expect(fetched?.current_streak).toBe(3);
    expect(fetched?.longest_streak).toBe(7);
  });

  test('inserts and reads one row in hash_cache', async () => {
    const hashRow: HashCacheRow = {
      asset_id: 'asset_100',
      perceptual_hash: '1100110011001100',
      computed_at: 1700000010,
    };

    await db.runAsync(
      `INSERT INTO hash_cache (asset_id, perceptual_hash, computed_at) VALUES (?, ?, ?)`,
      [hashRow.asset_id, hashRow.perceptual_hash, hashRow.computed_at],
    );

    const fetched = await db.getFirstAsync<HashCacheRow>(
      `SELECT * FROM hash_cache WHERE asset_id = ?`,
      ['asset_100'],
    );

    expect(fetched).not.toBeNull();
    expect(fetched?.asset_id).toBe('asset_100');
    expect(fetched?.perceptual_hash).toBe('1100110011001100');
  });
});
