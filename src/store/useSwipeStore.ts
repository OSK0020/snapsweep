import * as MediaLibrary from 'expo-media-library/legacy';
import { Platform } from 'react-native';
import { create } from 'zustand';
import { getExpoDatabase } from '../db/expoAdapter';
import { SwipeActionRow, TrashQueueRow } from '../db/schema';
import { filterAssets, FilterType } from '../services/filterEngine';
import { PhotoAsset, SwipeActionType } from '../types/photo';

import { fetchPaginatedPhotos } from '../services/mediaLibrary';

export interface SwipeHistoryItem {
  action: SwipeActionRow;
  asset: PhotoAsset;
  previousIndex: number;
}

export interface SwipeStoreState {
  rawAssets: PhotoAsset[];
  filteredAssets: PhotoAsset[];
  currentIndex: number;
  filter: FilterType;
  history: SwipeHistoryItem[];
  sessionId: string;
  endCursor: string | null;
  hasNextPage: boolean;
  isLoadingMore: boolean;
  stats: {
    kept: number;
    trashed: number;
    favorited: number;
    swipes: number;
  };
  setAssets: (assets: PhotoAsset[], endCursor?: string | null, hasNextPage?: boolean) => void;
  loadMoreAssets: () => Promise<void>;
  setFilter: (filter: FilterType) => void;
  swipeRight: (asset: PhotoAsset) => Promise<void>;
  swipeLeft: (asset: PhotoAsset) => Promise<void>;
  toggleFavorite: (asset: PhotoAsset) => Promise<void>;
  undo: () => Promise<void>;
  resetStack: () => void;
}

export const useSwipeStore = create<SwipeStoreState>((set, get) => ({
  rawAssets: [],
  filteredAssets: [],
  currentIndex: 0,
  filter: 'all',
  history: [],
  sessionId: `session_${Date.now()}`,
  endCursor: null,
  hasNextPage: false,
  isLoadingMore: false,
  stats: {
    kept: 0,
    trashed: 0,
    favorited: 0,
    swipes: 0,
  },

  setAssets: (assets: PhotoAsset[], endCursor: string | null = null, hasNextPage = false) => {
    const activeFilter = get().filter;
    const filtered = filterAssets(assets, activeFilter);
    set({
      rawAssets: assets,
      filteredAssets: filtered,
      currentIndex: 0,
      endCursor,
      hasNextPage,
      isLoadingMore: false,
    });
  },

  loadMoreAssets: async () => {
    const { hasNextPage, endCursor, isLoadingMore, rawAssets, filter: activeFilter } = get();
    if (!hasNextPage || isLoadingMore || !endCursor) return;

    set({ isLoadingMore: true });
    try {
      const result = await fetchPaginatedPhotos(50, endCursor);
      const existingIds = new Set(rawAssets.map((a) => a.id));
      const newAssets = result.assets.filter((a) => !existingIds.has(a.id));

      if (newAssets.length > 0) {
        const updatedRaw = [...rawAssets, ...newAssets];
        const updatedFiltered = filterAssets(updatedRaw, activeFilter);
        set({
          rawAssets: updatedRaw,
          filteredAssets: updatedFiltered,
          endCursor: result.endCursor,
          hasNextPage: result.hasNextPage,
          isLoadingMore: false,
        });
      } else {
        set({
          endCursor: result.endCursor,
          hasNextPage: result.hasNextPage,
          isLoadingMore: false,
        });
      }
    } catch (err) {
      console.warn('Failed to load more assets:', err);
      set({ isLoadingMore: false });
    }
  },

  setFilter: (newFilter: FilterType) => {
    const raw = get().rawAssets;
    const filtered = filterAssets(raw, newFilter);
    set({
      filter: newFilter,
      filteredAssets: filtered,
      currentIndex: 0,
    });
  },

  swipeRight: async (asset: PhotoAsset) => {
    const { currentIndex, sessionId, stats, history } = get();
    const actionId = `swipe_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    const actionRow: SwipeActionRow = {
      id: actionId,
      asset_id: asset.id,
      action: 'keep',
      session_id: sessionId,
      timestamp: Date.now(),
      undone: 0,
    };

    try {
      const db = await getExpoDatabase();
      await db.runAsync(
        'INSERT INTO swipe_actions (id, asset_id, action, session_id, timestamp, undone) VALUES (?, ?, ?, ?, ?, ?)',
        [
          actionRow.id,
          actionRow.asset_id,
          actionRow.action,
          actionRow.session_id,
          actionRow.timestamp,
          actionRow.undone,
        ],
      );

      await updateDailyStats(db, 'keep', 0);
    } catch (err) {
      console.warn('Failed to persist swipeRight action:', err);
    }

    set({
      currentIndex: currentIndex + 1,
      stats: {
        ...stats,
        kept: stats.kept + 1,
        swipes: stats.swipes + 1,
      },
      history: [
        ...history,
        {
          action: actionRow,
          asset,
          previousIndex: currentIndex,
        },
      ],
    });
  },

  swipeLeft: async (asset: PhotoAsset) => {
    const { currentIndex, sessionId, stats, history } = get();
    const actionId = `swipe_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    const actionRow: SwipeActionRow = {
      id: actionId,
      asset_id: asset.id,
      action: 'trash',
      session_id: sessionId,
      timestamp: Date.now(),
      undone: 0,
    };

    try {
      const db = await getExpoDatabase();
      await db.runAsync(
        'INSERT INTO swipe_actions (id, asset_id, action, session_id, timestamp, undone) VALUES (?, ?, ?, ?, ?, ?)',
        [
          actionRow.id,
          actionRow.asset_id,
          actionRow.action,
          actionRow.session_id,
          actionRow.timestamp,
          actionRow.undone,
        ],
      );

      const trashRow: TrashQueueRow = {
        asset_id: asset.id,
        added_at: Date.now(),
        file_size_bytes: asset.fileSizeBytes || 2500000,
        reviewed: 0,
      };

      await db.runAsync(
        'INSERT OR REPLACE INTO trash_queue (asset_id, added_at, file_size_bytes, reviewed) VALUES (?, ?, ?, ?)',
        [trashRow.asset_id, trashRow.added_at, trashRow.file_size_bytes, trashRow.reviewed],
      );

      await updateDailyStats(db, 'trash', 0);
    } catch (err) {
      console.warn('Failed to persist swipeLeft action:', err);
    }

    set({
      currentIndex: currentIndex + 1,
      stats: {
        ...stats,
        trashed: stats.trashed + 1,
        swipes: stats.swipes + 1,
      },
      history: [
        ...history,
        {
          action: actionRow,
          asset,
          previousIndex: currentIndex,
        },
      ],
    });
  },

  toggleFavorite: async (asset: PhotoAsset) => {
    const { sessionId, stats, history, filteredAssets } = get();
    const isFav = !asset.isFavoriteNative;

    const mediaLib = MediaLibrary as any;
    if (Platform.OS !== 'web' && typeof mediaLib.setFavoriteAsync === 'function') {
      try {
        await mediaLib.setFavoriteAsync(asset.id, isFav);
      } catch (err) {
        console.warn('Native favorite call failed, falling back to local state:', err);
      }
    }

    const updatedAsset = { ...asset, isFavoriteNative: isFav };
    const updatedFiltered = filteredAssets.map((a) => (a.id === asset.id ? updatedAsset : a));

    const actionId = `swipe_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const actionRow: SwipeActionRow = {
      id: actionId,
      asset_id: asset.id,
      action: 'favorite',
      session_id: sessionId,
      timestamp: Date.now(),
      undone: 0,
    };

    try {
      const db = await getExpoDatabase();
      await db.runAsync(
        'INSERT INTO swipe_actions (id, asset_id, action, session_id, timestamp, undone) VALUES (?, ?, ?, ?, ?, ?)',
        [
          actionRow.id,
          actionRow.asset_id,
          actionRow.action,
          actionRow.session_id,
          actionRow.timestamp,
          actionRow.undone,
        ],
      );

      await updateDailyStats(db, 'favorite', 0);
    } catch (err) {
      console.warn('Failed to persist favorite action:', err);
    }

    set({
      filteredAssets: updatedFiltered,
      stats: {
        ...stats,
        favorited: stats.favorited + (isFav ? 1 : -1),
      },
      history: [
        ...history,
        {
          action: actionRow,
          asset: updatedAsset,
          previousIndex: get().currentIndex,
        },
      ],
    });
  },

  undo: async () => {
    const { history, stats } = get();
    if (history.length === 0) return;

    const lastItem = history[history.length - 1];
    const newHistory = history.slice(0, -1);

    try {
      const db = await getExpoDatabase();
      await db.runAsync('UPDATE swipe_actions SET undone = 1 WHERE id = ?', [lastItem.action.id]);

      if (lastItem.action.action === 'trash') {
        await db.runAsync('DELETE FROM trash_queue WHERE asset_id = ?', [lastItem.asset.id]);
      } else if (lastItem.action.action === 'favorite' && Platform.OS !== 'web') {
        const mediaLib = MediaLibrary as any;
        if (typeof mediaLib.setFavoriteAsync === 'function') {
          try {
            await mediaLib.setFavoriteAsync(lastItem.asset.id, false);
          } catch (err) {
            console.warn('Native favorite undo failed:', err);
          }
        }
      }
    } catch (err) {
      console.warn('Failed to persist undo action:', err);
    }

    const restoredIndex = Math.max(0, lastItem.previousIndex);

    set({
      history: newHistory,
      currentIndex: restoredIndex,
      stats: {
        ...stats,
        kept: lastItem.action.action === 'keep' ? Math.max(0, stats.kept - 1) : stats.kept,
        trashed:
          lastItem.action.action === 'trash' ? Math.max(0, stats.trashed - 1) : stats.trashed,
        swipes: Math.max(0, stats.swipes - 1),
      },
    });
  },

  resetStack: () => {
    set({
      currentIndex: 0,
      history: [],
      endCursor: null,
      hasNextPage: false,
      isLoadingMore: false,
      stats: {
        kept: 0,
        trashed: 0,
        favorited: 0,
        swipes: 0,
      },
    });
  },
}));

async function updateDailyStats(
  db: any,
  action: SwipeActionType,
  bytesFreed: number,
): Promise<void> {
  const today = new Date().toISOString().split('T')[0];
  const existing = await db.getFirstAsync('SELECT * FROM daily_stats WHERE date = ?', [today]);

  if (existing) {
    await db.runAsync(
      `UPDATE daily_stats SET 
        swipes_count = swipes_count + 1,
        kept_count = kept_count + ?,
        trashed_count = trashed_count + ?,
        favorited_count = favorited_count + ?,
        bytes_freed = bytes_freed + ?
       WHERE date = ?`,
      [
        action === 'keep' ? 1 : 0,
        action === 'trash' ? 1 : 0,
        action === 'favorite' ? 1 : 0,
        bytesFreed,
        today,
      ],
    );
  } else {
    await db.runAsync(
      `INSERT INTO daily_stats (date, swipes_count, kept_count, trashed_count, favorited_count, bytes_freed, streak_day) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        today,
        1,
        action === 'keep' ? 1 : 0,
        action === 'trash' ? 1 : 0,
        action === 'favorite' ? 1 : 0,
        bytesFreed,
        1,
      ],
    );
  }
}
