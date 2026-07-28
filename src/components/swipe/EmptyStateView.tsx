import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSwipeStore } from '../../store/useSwipeStore';

export function EmptyStateView() {
  const { resetStack, stats, filter, setFilter } = useSwipeStore();

  const estimatedSavedMB = Math.round((stats.trashed * 2.5 * 10) / 10);

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.badgeContainer}>
          <Text style={styles.badgeText}>✨ SESSION COMPLETE</Text>
        </View>

        <Text style={styles.emoji}>🏆</Text>
        <Text style={styles.title}>Library Decluttered!</Text>
        <Text style={styles.subtitle}>
          Great work! You&apos;ve processed all photos in the{' '}
          <Text style={styles.highlight}>{filter}</Text> stack.
        </Text>

        {/* Peak-End Metrics Summary Grid */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.kept}</Text>
            <Text style={styles.statLabel}>Kept</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.trashed}</Text>
            <Text style={styles.statLabel}>Staged Trash</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.statItem}>
            <Text style={[styles.statNumber, styles.greenText]}>{estimatedSavedMB} MB</Text>
            <Text style={styles.statLabel}>Freed</Text>
          </View>
        </View>

        <View style={styles.buttonGroup}>
          {filter !== 'all' && (
            <Pressable
              style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
              onPress={() => setFilter('all')}
            >
              <Text style={styles.primaryButtonText}>Switch to All Photos</Text>
            </Pressable>
          )}

          <Pressable
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
            onPress={resetStack}
          >
            <Text style={styles.secondaryButtonText}>Re-swipe Stack</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
    maxWidth: 360,
    width: '100%',
    elevation: 6,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  badgeContainer: {
    backgroundColor: 'rgba(14, 165, 233, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#0EA5E9',
    marginBottom: 16,
  },
  badgeText: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  emoji: {
    fontSize: 54,
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#F8FAFC',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  highlight: {
    color: '#38BDF8',
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 24,
    width: '100%',
    justifyContent: 'space-around',
    borderWidth: 1,
    borderColor: '#334155',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F8FAFC',
  },
  greenText: {
    color: '#10B981',
  },
  statLabel: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 32,
    backgroundColor: '#334155',
  },
  buttonGroup: {
    gap: 12,
    width: '100%',
  },
  primaryButton: {
    backgroundColor: '#0EA5E9',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#334155',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.8,
  },
});
