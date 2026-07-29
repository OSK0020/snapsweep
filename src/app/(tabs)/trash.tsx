import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, View } from 'react-native';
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
  restoreSelectedTrashItems,
  restoreTrashItem,
  StagedTrashItem,
} from '../../services/trashService';

export default function TrashBinScreen() {
  const [items, setItems] = useState<StagedTrashItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [previewItem, setPreviewItem] = useState<StagedTrashItem | null>(null);
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedAssetIds, setSelectedAssetIds] = useState<Set<string>>(new Set());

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

  const toggleSelectAsset = (assetId: string) => {
    setSelectedAssetIds((prev) => {
      const next = new Set(prev);
      if (next.has(assetId)) {
        next.delete(assetId);
      } else {
        next.add(assetId);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    setSelectedAssetIds(new Set(items.map((i) => i.assetId)));
  };

  const handleDeselectAll = () => {
    setSelectedAssetIds(new Set());
  };

  const handleRestoreItem = async (assetId: string) => {
    await restoreTrashItem(assetId);
    setItems((prev) => prev.filter((i) => i.assetId !== assetId));
    setSelectedAssetIds((prev) => {
      const next = new Set(prev);
      next.delete(assetId);
      return next;
    });
  };

  const handleRestoreSelected = async () => {
    const idsToRestore = Array.from(selectedAssetIds);
    if (idsToRestore.length === 0) return;

    await restoreSelectedTrashItems(idsToRestore);
    setItems((prev) => prev.filter((i) => !selectedAssetIds.has(i.assetId)));
    setSelectedAssetIds(new Set());
  };

  const handleRestoreAll = async () => {
    await restoreAllTrashItems();
    setItems([]);
    setSelectedAssetIds(new Set());
  };

  const handleDeleteSelected = async () => {
    const itemsToDelete = items.filter((i) => selectedAssetIds.has(i.assetId));
    if (itemsToDelete.length === 0 || deleting) return;

    setDeleting(true);
    try {
      const result = await executeBatchDelete(itemsToDelete);

      if (result.success) {
        setItems((prev) => prev.filter((i) => !selectedAssetIds.has(i.assetId)));
        setSelectedAssetIds(new Set());
      } else if (result.failedCount > 0) {
        // Partial deletion or complete failure
        const failedSet = new Set(result.failedAssetIds);
        setItems((prev) => prev.filter((i) => failedSet.has(i.assetId)));
        setSelectedAssetIds(failedSet);

        Alert.alert(
          'Deletion Partial Success',
          `${result.succeededCount} photo(s) deleted successfully. ${result.failedCount} photo(s) failed to delete. Check storage permissions and try again.`,
        );
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteAll = async () => {
    if (items.length === 0 || deleting) return;

    setDeleting(true);
    try {
      const result = await executeBatchDelete(items);
      if (result.success) {
        setItems([]);
        setSelectedAssetIds(new Set());
      } else if (result.failedCount > 0) {
        const failedSet = new Set(result.failedAssetIds);
        setItems((prev) => prev.filter((i) => failedSet.has(i.assetId)));

        Alert.alert(
          'Deletion Failure',
          `${result.succeededCount} photo(s) deleted successfully. ${result.failedCount} photo(s) failed to delete. Check storage permissions and try again.`,
        );
      }
    } finally {
      setDeleting(false);
    }
  };

  const totalBytes = items.reduce((sum, i) => sum + (i.fileSizeBytes || 2500000), 0);
  const selectedItems = items.filter((i) => selectedAssetIds.has(i.assetId));
  const selectedBytes = selectedItems.reduce((sum, i) => sum + (i.fileSizeBytes || 2500000), 0);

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
              isSelectMode={isSelectMode}
              isSelected={selectedAssetIds.has(item.assetId)}
              onToggleSelect={toggleSelectAsset}
              onLongPressItem={(target) => {
                setIsSelectMode(true);
                toggleSelectAsset(target.assetId);
              }}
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
        isSelectMode={isSelectMode}
        selectedCount={selectedAssetIds.size}
        selectedBytes={selectedBytes}
        onToggleSelectMode={() => {
          setIsSelectMode((prev) => !prev);
          setSelectedAssetIds(new Set());
        }}
        onSelectAll={handleSelectAll}
        onDeselectAll={handleDeselectAll}
        onDeleteSelected={handleDeleteSelected}
        onRestoreSelected={handleRestoreSelected}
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
