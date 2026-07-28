import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSwipeStore } from '../../store/useSwipeStore';

export function TopBar() {
  const router = useRouter();
  const { filter, stats } = useSwipeStore();

  const getFilterLabel = () => {
    switch (filter) {
      case 'screenshots':
        return 'Screenshots';
      case 'large_videos':
        return 'Large Videos';
      case 'on_this_day':
        return 'On This Day';
      case 'favorites':
        return 'Favorites';
      case 'all':
      default:
        return 'All Photos';
    }
  };

  const estimatedSavedMB = Math.round((stats.trashed * 2.5 * 10) / 10);

  return (
    <View style={styles.container}>
      {/* Streak Fire Badge */}
      <View style={styles.streakBadge}>
        <Text style={styles.fireEmoji}>🔥</Text>
        <Text style={styles.streakText}>{stats.swipes}</Text>
      </View>

      {/* Filter Pill */}
      <Pressable
        style={({ pressed }) => [styles.filterPill, pressed && styles.pressed]}
        onPress={() => router.push('/filter-sheet')}
        accessibilityRole="button"
        accessibilityLabel="Open filter sheet"
      >
        <View style={styles.dotIndicator} />
        <Text style={styles.filterPillText}>{getFilterLabel()}</Text>
        <Text style={styles.chevronIcon}>▾</Text>
      </Pressable>

      {/* Storage Saved Glow Badge */}
      <View style={styles.spaceLabel}>
        <Text style={styles.spaceIcon}>⚡</Text>
        <Text style={styles.spaceText}>{estimatedSavedMB} MB</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    width: '100%',
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 41, 59, 0.85)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    gap: 6,
  },
  fireEmoji: {
    fontSize: 15,
  },
  streakText: {
    color: '#F59E0B',
    fontSize: 14,
    fontWeight: '800',
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0EA5E9',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
    elevation: 4,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  dotIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
  filterPillText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  chevronIcon: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  spaceLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 41, 59, 0.85)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    gap: 6,
  },
  spaceIcon: {
    fontSize: 14,
  },
  spaceText: {
    color: '#10B981',
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
});
