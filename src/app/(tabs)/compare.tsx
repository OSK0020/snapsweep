import { Image } from 'expo-image';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getExpoDatabase } from '../../db/expoAdapter';
import { DuplicateGroupRow } from '../../db/schema';
import { fetchPaginatedPhotos } from '../../services/mediaLibrary';
import { PhotoAsset } from '../../types/photo';

interface LoadedDuplicatePair {
  group: DuplicateGroupRow;
  assetA: PhotoAsset | null;
  assetB: PhotoAsset | null;
}

export default function CompareScreen() {
  const [pairs, setPairs] = useState<LoadedDuplicatePair[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDuplicateGroups = useCallback(async () => {
    setLoading(true);
    try {
      const db = await getExpoDatabase();
      const rows = await db.getAllAsync<DuplicateGroupRow>(
        'SELECT * FROM duplicate_groups WHERE resolved = 0 ORDER BY similarity_score DESC',
      );

      const allPhotosResult = await fetchPaginatedPhotos(200);
      const photoMap = new Map(allPhotosResult.assets.map((a) => [a.id, a]));

      const loaded: LoadedDuplicatePair[] = rows.map((row: DuplicateGroupRow) => {
        const ids: string[] = JSON.parse(row.asset_ids || '[]');
        const assetA = photoMap.get(ids[0]) || null;
        const assetB = photoMap.get(ids[1]) || null;
        return { group: row, assetA, assetB };
      });

      setPairs(loaded);
    } catch (err) {
      console.error('Failed to load duplicate groups:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDuplicateGroups();
  }, [loadDuplicateGroups]);

  const resolvePair = async (groupId: string, keepAssetId: string, trashAssetId: string | null) => {
    const db = await getExpoDatabase();

    // Mark duplicate group resolved in SQLite
    await db.runAsync('UPDATE duplicate_groups SET resolved = 1 WHERE group_id = ?', [groupId]);

    // If a trash asset was chosen, stage it in trash_queue
    if (trashAssetId) {
      await db.runAsync(
        'INSERT OR REPLACE INTO trash_queue (asset_id, added_at, file_size_bytes, reviewed) VALUES (?, ?, ?, ?)',
        [trashAssetId, Date.now(), 2500000, 0],
      );
    }

    setPairs((prev) => prev.filter((p) => p.group.group_id !== groupId));
  };

  const renderPairItem = ({ item }: { item: LoadedDuplicatePair }) => {
    const { group, assetA, assetB } = item;
    const similarityPercent = Math.round((group.similarity_score || 0.9) * 100);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.groupTitle}>Duplicate Group</Text>
          <View style={styles.scoreBadge}>
            <Text style={styles.scoreBadgeText}>{similarityPercent}% Similar</Text>
          </View>
        </View>

        {/* Side-by-side Viewer */}
        <View style={styles.sideBySideViewer}>
          {/* Slot A */}
          <View style={styles.slot}>
            {assetA ? (
              <>
                <Image source={{ uri: assetA.uri }} style={styles.slotImage} contentFit="cover" />
                <Text style={styles.slotMeta}>
                  {assetA.width}×{assetA.height}
                </Text>
              </>
            ) : (
              <View style={styles.emptySlot}>
                <Text style={styles.emptySlotText}>Photo A</Text>
              </View>
            )}
          </View>

          {/* Slot B */}
          <View style={styles.slot}>
            {assetB ? (
              <>
                <Image source={{ uri: assetB.uri }} style={styles.slotImage} contentFit="cover" />
                <Text style={styles.slotMeta}>
                  {assetB.width}×{assetB.height}
                </Text>
              </>
            ) : (
              <View style={styles.emptySlot}>
                <Text style={styles.emptySlotText}>Photo B</Text>
              </View>
            )}
          </View>
        </View>

        {/* Resolution Action Buttons */}
        <View style={styles.actionRow}>
          {assetA && assetB && (
            <>
              <Pressable
                style={({ pressed }) => [
                  styles.actionButton,
                  styles.keepAButton,
                  pressed && styles.pressed,
                ]}
                onPress={() => resolvePair(group.group_id, assetA.id, assetB.id)}
              >
                <Text style={styles.actionButtonText}>Keep Left</Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.actionButton,
                  styles.keepBothButton,
                  pressed && styles.pressed,
                ]}
                onPress={() => resolvePair(group.group_id, assetA.id, null)}
              >
                <Text style={styles.actionButtonText}>Keep Both</Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.actionButton,
                  styles.keepBButton,
                  pressed && styles.pressed,
                ]}
                onPress={() => resolvePair(group.group_id, assetB.id, assetA.id)}
              >
                <Text style={styles.actionButtonText}>Keep Right</Text>
              </Pressable>
            </>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Compare Mode</Text>
        <Text style={styles.headerSubtitle}>
          {pairs.length} potential duplicate group{pairs.length === 1 ? '' : 's'} detected
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color="#0EA5E9" />
          <Text style={styles.loadingText}>Scanning for duplicates…</Text>
        </View>
      ) : pairs.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyEmoji}>✨</Text>
          <Text style={styles.emptyTitle}>No Duplicates Found</Text>
          <Text style={styles.emptySub}>
            Photo Declutter processes your library in the background. Swipe more photos to run
            duplicate detection!
          </Text>
        </View>
      ) : (
        <FlatList
          data={pairs}
          keyExtractor={(item) => item.group.group_id}
          renderItem={renderPairItem}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#F8FAFC',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 2,
  },
  loadingBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 14,
  },
  emptyBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#F8FAFC',
    marginBottom: 8,
  },
  emptySub: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 20,
  },
  listContainer: {
    padding: 16,
    gap: 16,
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  groupTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  scoreBadge: {
    backgroundColor: 'rgba(14, 165, 233, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#0EA5E9',
  },
  scoreBadgeText: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '700',
  },
  sideBySideViewer: {
    flexDirection: 'row',
    gap: 12,
    height: 180,
    marginBottom: 16,
  },
  slot: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  slotImage: {
    width: '100%',
    height: '100%',
  },
  slotMeta: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    backgroundColor: 'rgba(0,0,0,0.7)',
    color: '#FFFFFF',
    fontSize: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  emptySlot: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptySlotText: {
    color: '#64748B',
    fontSize: 13,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keepAButton: {
    backgroundColor: '#0EA5E9',
  },
  keepBothButton: {
    backgroundColor: '#334155',
  },
  keepBButton: {
    backgroundColor: '#0284C7',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.8,
  },
});
