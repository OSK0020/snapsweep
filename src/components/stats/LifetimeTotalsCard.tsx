import { StyleSheet, Text, View } from 'react-native';
import { LifetimeTotals, StreakState } from '../../services/streakService';

interface LifetimeTotalsCardProps {
  streak: StreakState;
  totals: LifetimeTotals;
}

export function LifetimeTotalsCard({ streak, totals }: LifetimeTotalsCardProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Performance Bento</Text>

      <View style={styles.bentoGrid}>
        {/* Large Highlight Bento: Storage Freed */}
        <View style={[styles.bentoCard, styles.largeBento, styles.emeraldGlow]}>
          <View style={styles.bentoHeader}>
            <Text style={styles.bentoEmoji}>⚡</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>LIFETIME SAVED</Text>
            </View>
          </View>
          <Text style={styles.largeValue}>{totals.formattedBytesFreed}</Text>
          <Text style={styles.bentoSubtext}>Space recovered from camera roll</Text>
        </View>

        {/* Small Bento 1: Current Streak */}
        <View style={[styles.bentoCard, styles.smallBento, styles.amberGlow]}>
          <Text style={styles.bentoEmoji}>🔥</Text>
          <Text style={styles.smallValue}>{streak.currentStreak} Days</Text>
          <Text style={styles.bentoSubtext}>Active Streak</Text>
        </View>

        {/* Small Bento 2: Longest Streak */}
        <View style={[styles.bentoCard, styles.smallBento, styles.skyGlow]}>
          <Text style={styles.bentoEmoji}>🏆</Text>
          <Text style={styles.smallValue}>{streak.longestStreak} Days</Text>
          <Text style={styles.bentoSubtext}>Best Streak</Text>
        </View>

        {/* Small Bento 3: Total Swipes */}
        <View style={[styles.bentoCard, styles.smallBento, styles.indigoGlow]}>
          <Text style={styles.bentoEmoji}>📱</Text>
          <Text style={styles.smallValue}>{totals.totalSwipes}</Text>
          <Text style={styles.bentoSubtext}>Total Swipes</Text>
        </View>

        {/* Small Bento 4: Total Favorited */}
        <View style={[styles.bentoCard, styles.smallBento, styles.roseGlow]}>
          <Text style={styles.bentoEmoji}>💖</Text>
          <Text style={styles.smallValue}>{totals.totalFavorited}</Text>
          <Text style={styles.bentoSubtext}>Favorited</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#F8FAFC',
    letterSpacing: 0.5,
  },
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  bentoCard: {
    backgroundColor: '#1E293B',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  largeBento: {
    width: '100%',
    backgroundColor: '#0F172A',
    gap: 8,
  },
  smallBento: {
    width: '48%',
    backgroundColor: '#0F172A',
    justifyContent: 'space-between',
    minHeight: 110,
  },
  emeraldGlow: {
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  amberGlow: {
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  skyGlow: {
    borderColor: 'rgba(14, 165, 233, 0.3)',
  },
  indigoGlow: {
    borderColor: 'rgba(99, 102, 241, 0.3)',
  },
  roseGlow: {
    borderColor: 'rgba(244, 63, 94, 0.3)',
  },
  bentoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bentoEmoji: {
    fontSize: 22,
  },
  badge: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#10B981',
  },
  badgeText: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  largeValue: {
    fontSize: 32,
    fontWeight: '900',
    color: '#10B981',
    letterSpacing: -0.5,
  },
  smallValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#F8FAFC',
    marginTop: 4,
  },
  bentoSubtext: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '500',
  },
});
