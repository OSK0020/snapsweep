import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButtonBar } from '../../components/swipe/ActionButtonBar';
import { CardStack } from '../../components/swipe/CardStack';
import { EmptyStateView } from '../../components/swipe/EmptyStateView';
import { TopBar } from '../../components/swipe/TopBar';
import { ToastSnackbar } from '../../components/ui/ToastSnackbar';
import { fetchPaginatedPhotos } from '../../services/mediaLibrary';
import { processAssetHashesAndFindDuplicates } from '../../services/perceptualHash';
import { useSwipeStore } from '../../store/useSwipeStore';

export default function SwipeScreen() {
  const {
    filteredAssets,
    currentIndex,
    setAssets,
    loadMoreAssets,
    hasNextPage,
    isLoadingMore,
    history,
    undo,
  } = useSwipeStore();
  const [initialLoading, setInitialLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  useEffect(() => {
    async function initSwipeStack() {
      try {
        const result = await fetchPaginatedPhotos(50);
        setAssets(result.assets, result.endCursor, result.hasNextPage);

        setTimeout(() => {
          processAssetHashesAndFindDuplicates(result.assets).catch(() => {});
        }, 1000);
      } catch (err) {
        console.error('Failed to initialize swipe stack:', err);
      } finally {
        setInitialLoading(false);
      }
    }

    initSwipeStack();
  }, [setAssets]);

  // Windowed Pagination: Auto-fetch next page of photos when approaching end of loaded stack
  useEffect(() => {
    if (
      !initialLoading &&
      hasNextPage &&
      !isLoadingMore &&
      currentIndex >= filteredAssets.length - 10
    ) {
      loadMoreAssets();
    }
  }, [
    currentIndex,
    filteredAssets.length,
    hasNextPage,
    isLoadingMore,
    initialLoading,
    loadMoreAssets,
  ]);

  // Show Toast Snackbar when new action is recorded in history
  useEffect(() => {
    if (history.length > 0) {
      const lastAction = history[history.length - 1];
      let msg = '';
      if (lastAction.action.action === 'trash') {
        msg = 'Staged photo in Trash Queue';
      } else if (lastAction.action.action === 'keep') {
        msg = 'Kept photo in library';
      } else if (lastAction.action.action === 'favorite') {
        msg = lastAction.asset.isFavoriteNative
          ? 'Added photo to Favorites ❤️'
          : 'Removed from Favorites';
      }

      if (msg) {
        setToastMessage(msg);
        setToastVisible(true);
      }
    }
  }, [history]);

  const handleToastUndo = () => {
    undo();
    setToastVisible(false);
  };

  if (initialLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0EA5E9" />
        <Text style={styles.loadingText}>Preparing photo stack…</Text>
      </SafeAreaView>
    );
  }

  const hasRemainingCards = currentIndex < filteredAssets.length;

  return (
    <SafeAreaView style={styles.container}>
      <TopBar />

      <View style={styles.stackContainer}>
        {hasRemainingCards ? (
          <CardStack assets={filteredAssets} currentIndex={currentIndex} />
        ) : (
          <EmptyStateView />
        )}
      </View>

      {hasRemainingCards && <ActionButtonBar />}

      {/* Floating Optimistic Toast Snackbar */}
      <ToastSnackbar
        visible={toastVisible}
        message={toastMessage}
        actionText="Undo"
        onAction={handleToastUndo}
        onDismiss={() => setToastVisible(false)}
        durationMs={4000}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'space-between',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 14,
  },
  stackContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
