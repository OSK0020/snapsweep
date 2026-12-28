import { Image } from 'expo-image';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getExpoDatabase } from '../../db/expoAdapter';
import { DuplicateGroupRow } from '../../db/schema';
import { fetchPaginatedPhotos } from '../../services/mediaLibrary';
import { formatBytes } from '../../services/trashService';
import { PhotoAsset } from '../../types/photo';

interface LoadedDuplicatePair {
  group: DuplicateGroupRow;
  assetA: PhotoAsset | null;
  assetB: PhotoAsset | null;
}

export default function CompareScreen() {
  const [pairs, setPairs] = useState<LoadedDuplicatePair[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAsset, setSelectedAsset] = useState<PhotoAsset | null>(null);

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
        let ids: string[] = [];
        try {
          ids = JSON.parse(row.asset_ids || '[]');
        } catch {
          ids = [];
        }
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
    try {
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
    } catch (err) {
      console.error('Failed to resolve duplicate pair:', err);
    }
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
          <Pressable style={styles.slot} onPress={() => assetA && setSelectedAsset(assetA)}>
            {assetA ? (
              <>
                <Image source={{ uri: assetA.uri }} style={styles.slotImage} contentFit="cover" />
                <Text style={styles.slotMeta}>
                  {assetA.width}×{assetA.height} • {formatBytes(assetA.fileSizeBytes || 2500000)}
                </Text>
              </>
            ) : (
              <View style={styles.emptySlot}>
                <Text style={styles.emptySlotText}>Photo A</Text>
              </View>
            )}
          </Pressable>

          {/* Slot B */}
          <Pressable style={styles.slot} onPress={() => assetB && setSelectedAsset(assetB)}>
            {assetB ? (
              <>
                <Image source={{ uri: assetB.uri }} style={styles.slotImage} contentFit="cover" />
                <Text style={styles.slotMeta}>
                  {assetB.width}×{assetB.height} • {formatBytes(assetB.fileSizeBytes || 2500000)}
                </Text>
              </>
            ) : (
              <View style={styles.emptySlot}>
                <Text style={styles.emptySlotText}>Photo B</Text>
              </View>
            )}
          </Pressable>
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
            SnapSweep processes your library in the background. Swipe more photos to run duplicate
            detection!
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

      {/* Enlarged Photo Viewer & EXIF Metadata Inspector Modal */}
      <Modal
        visible={Boolean(selectedAsset)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedAsset(null)}
      >
        <View style={styles.modalOverlay}>
          <SafeAreaView style={styles.modalContainer}>
            <Pressable style={styles.closeButton} onPress={() => setSelectedAsset(null)}>
              <Text style={styles.closeButtonText}>✕ Close</Text>
            </Pressable>

            {selectedAsset && (
              <View style={styles.modalContent}>
                <Image
                  source={{ uri: selectedAsset.uri }}
                  style={styles.modalImage}
                  contentFit="contain"
                />

                {/* EXIF Metadata Sheet */}
                <View style={styles.exifSheet}>
                  <Text style={styles.exifTitle}>EXIF Photo Details</Text>
                  <View style={styles.exifGrid}>
                    <View style={styles.exifPill}>
                      <Text style={styles.exifPillLabel}>Resolution</Text>
                      <Text style={styles.exifPillValue}>
                        {selectedAsset.width} × {selectedAsset.height}
                      </Text>
                    </View>
                    <View style={styles.exifPill}>
                      <Text style={styles.exifPillLabel}>Est. Size</Text>
                      <Text style={styles.exifPillValue}>
                        {formatBytes(selectedAsset.fileSizeBytes || 2500000)}
                      </Text>
                    </View>
                    <View style={styles.exifPill}>
                      <Text style={styles.exifPillLabel}>Date</Text>
                      <Text style={styles.exifPillValue}>
                        {new Date(selectedAsset.creationDate).toLocaleDateString()}
                      </Text>
                    </View>
                    <View style={styles.exifPill}>
                      <Text style={styles.exifPillLabel}>Type</Text>
                      <Text style={styles.exifPillValue}>
                        {selectedAsset.isScreenshot ? 'Screenshot' : selectedAsset.type}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            )}
          </SafeAreaView>
        </View>
      </Modal>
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
  },
  modalContainer: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  closeButton: {
    alignSelf: 'flex-end',
    backgroundColor: '#1E293B',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  closeButtonText: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    marginVertical: 16,
  },
  modalImage: {
    width: '100%',
    flex: 1,
    borderRadius: 16,
  },
  exifSheet: {
    width: '100%',
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 12,
  },
  exifTitle: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '700',
  },
  exifGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  exifPill: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#0F172A',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  exifPillLabel: {
    color: '#94A3B8',
    fontSize: 11,
    marginBottom: 2,
  },
  exifPillValue: {
    color: '#38BDF8',
    fontSize: 13,
    fontWeight: '700',
  },
});
