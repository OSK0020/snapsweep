import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BatchDeleteBar } from '../../components/trash/BatchDeleteBar';
import { SpaceSavedHeader } from '../../components/trash/SpaceSavedHeader';
import { TrashGridCell } from '../../components/trash/TrashGridCell';
import { TrashPreviewModal } from '../../components/trash/TrashPreviewModal';
import {
  executeBatchDelete,
  fetchStagedTrashItems,
  resolveLazyFileSizes,
  restoreAllTrashItems,
  restoreTrashItem,
  StagedTrashItem,
} from '../../services/trashService';

export default function TrashBinScreen() {
  const [items, setItems] = useState<StagedTrashItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [previewItem, setPreviewItem] = useState<StagedTrashItem | null>(null);

  const loadTrash = useCallback(async () => {
    setLoading(true);
    try {
      const fetched = await fetchStagedTrashItems();
      setItems(fetched);
      const resolved = await resolveLazyFileSizes(fetched);
      setItems(resolved);
    } catch (err) {
      console.error('Failed to load trash queue:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadTrash();
    }, [loadTrash]),
  );

  const handleRestoreItem = async (assetId: string) => {
    await restoreTrashItem(assetId);
    setItems((prev) => prev.filter((i) => i.assetId !== assetId));
  };

  const handleRestoreAll = async () => {
    await restoreAllTrashItems();
    setItems([]);
  };

  const handleDeleteAll = async () => {
    if (items.length === 0 || deleting) return;

    setDeleting(true);
    try {
      const result = await executeBatchDelete(items);
      if (result.success) {
        setItems([]);
      }
    } finally {
      setDeleting(false);
    }
  };

  const totalBytes = items.reduce((sum, i) => sum + (i.fileSizeBytes || 2500000), 0);

  return (
    <SafeAreaView style={styles.container}>
      <SpaceSavedHeader stagedCount={items.length} stagedBytes={totalBytes} />

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#0EA5E9" />
          <Text style={styles.loadingText}>Loading staged trash items…</Text>
        </View>
      ) : items.length === 0 ? (
        <View style={styles.centerBox}>
          <Text style={styles.emptyEmoji}>🎉</Text>
          <Text style={styles.emptyTitle}>Trash Queue Empty</Text>
          <Text style={styles.emptySubtitle}>
            When you swipe left on photos during decluttering, they will be staged here for review
            before batch deletion.
          </Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.assetId}
          numColumns={3}
          renderItem={({ item }) => (
            <TrashGridCell
              item={item}
              onPressItem={(selected) => setPreviewItem(selected)}
              onRestoreItem={handleRestoreItem}
            />
          )}
          contentContainerStyle={styles.gridContent}
        />
      )}

      <BatchDeleteBar
        stagedCount={items.length}
        stagedBytes={totalBytes}
        deleting={deleting}
        onDeleteAll={handleDeleteAll}
        onRestoreAll={handleRestoreAll}
      />

      <TrashPreviewModal
        item={previewItem}
        visible={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        onRestore={handleRestoreItem}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 10,
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 14,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#F8FAFC',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 20,
  },
  gridContent: {
    padding: 16,
    gap: 8,
  },
});
