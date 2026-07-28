import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSwipeStore } from '../../store/useSwipeStore';

export function ActionButtonBar() {
  const { filteredAssets, currentIndex, swipeRight, swipeLeft, toggleFavorite, undo, history } =
    useSwipeStore();

  const currentAsset = filteredAssets[currentIndex];
  const canUndo = history.length > 0;
  const isFavorite = currentAsset?.isFavoriteNative || false;

  const handleTrash = () => {
    if (currentAsset) {
      swipeLeft(currentAsset);
    }
  };

  const handleKeep = () => {
    if (currentAsset) {
      swipeRight(currentAsset);
    }
  };

  const handleFavorite = () => {
    if (currentAsset) {
      toggleFavorite(currentAsset);
    }
  };

  const handleUndo = () => {
    if (canUndo) {
      undo();
    }
  };

  return (
    <View style={styles.dockContainer}>
      <View style={styles.dockInner}>
        {/* Undo Button */}
        <Pressable
          style={({ pressed }) => [
            styles.secondaryCircle,
            !canUndo && styles.disabledButton,
            pressed && canUndo && styles.buttonPressed,
          ]}
          onPress={handleUndo}
          disabled={!canUndo}
          accessibilityRole="button"
          accessibilityLabel="Undo last action"
        >
          <Text style={styles.secondaryIcon}>↩️</Text>
        </Pressable>

        {/* Trash Action Button */}
        <Pressable
          style={({ pressed }) => [
            styles.primaryCircle,
            styles.trashCircle,
            !currentAsset && styles.disabledButton,
            pressed && currentAsset && styles.buttonPressed,
          ]}
          onPress={handleTrash}
          disabled={!currentAsset}
          accessibilityRole="button"
          accessibilityLabel="Trash photo"
        >
          <Text style={styles.primaryIcon}>🗑️</Text>
        </Pressable>

        {/* Favorite Button */}
        <Pressable
          style={({ pressed }) => [
            styles.secondaryCircle,
            isFavorite && styles.favoriteActiveCircle,
            !currentAsset && styles.disabledButton,
            pressed && currentAsset && styles.buttonPressed,
          ]}
          onPress={handleFavorite}
          disabled={!currentAsset}
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? 'Remove favorite' : 'Mark as favorite'}
        >
          <Text style={styles.secondaryIcon}>{isFavorite ? '❤️' : '🤍'}</Text>
        </Pressable>

        {/* Keep Action Button */}
        <Pressable
          style={({ pressed }) => [
            styles.primaryCircle,
            styles.keepCircle,
            !currentAsset && styles.disabledButton,
            pressed && currentAsset && styles.buttonPressed,
          ]}
          onPress={handleKeep}
          disabled={!currentAsset}
          accessibilityRole="button"
          accessibilityLabel="Keep photo"
        >
          <Text style={styles.primaryIcon}>✅</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dockContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    paddingTop: 8,
    width: '100%',
  },
  dockInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    backgroundColor: 'rgba(30, 41, 59, 0.9)',
    borderRadius: 36,
    paddingHorizontal: 16,
    paddingVertical: 10,
    width: '100%',
    maxWidth: 360,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    elevation: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
  },
  secondaryCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  secondaryIcon: {
    fontSize: 20,
  },
  favoriteActiveCircle: {
    backgroundColor: '#881337',
    borderColor: '#E11D48',
  },
  primaryCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  trashCircle: {
    backgroundColor: '#DC2626',
    shadowColor: '#DC2626',
  },
  keepCircle: {
    backgroundColor: '#16A34A',
    shadowColor: '#16A34A',
  },
  primaryIcon: {
    fontSize: 26,
  },
  disabledButton: {
    opacity: 0.35,
  },
  buttonPressed: {
    transform: [{ scale: 0.9 }],
    opacity: 0.85,
  },
});
