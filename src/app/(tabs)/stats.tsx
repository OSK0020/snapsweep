import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DailyGoalProgress } from '../../components/stats/DailyGoalProgress';
import { LifetimeTotalsCard } from '../../components/stats/LifetimeTotalsCard';
import { SpaceSavedTrendChart } from '../../components/stats/SpaceSavedTrendChart';
import { StreakCalendar } from '../../components/stats/StreakCalendar';
import { SwipeVolumeChart } from '../../components/stats/SwipeVolumeChart';
import {
  calculateStreakState,
  getLifetimeTotals,
  LifetimeTotals,
  StreakState,
} from '../../services/streakService';

export default function StatsScreen() {
  const [streak, setStreak] = useState<StreakState | null>(null);
  const [totals, setTotals] = useState<LifetimeTotals | null>(null);
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const streakData = await calculateStreakState(10);
      const totalsData = await getLifetimeTotals();
      setStreak(streakData);
      setTotals(totalsData);
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [loadStats]),
  );

  if (loading || !streak || !totals) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0EA5E9" />
        <Text style={styles.loadingText}>Loading analytics…</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Declutter Analytics</Text>
        <Text style={styles.headerSubtitle}>Habits, Streaks & Storage Stats</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <DailyGoalProgress
          todaySwipes={streak.todaySwipes}
          dailyGoal={streak.dailyGoal}
          todayCompleted={streak.todayCompleted}
        />

        <LifetimeTotalsCard streak={streak} totals={totals} />

        <StreakCalendar streak={streak} />

        <SwipeVolumeChart streak={streak} />

        <SpaceSavedTrendChart totals={totals} />
      </ScrollView>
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
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 14,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
});
