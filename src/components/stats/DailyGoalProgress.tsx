import { StyleSheet, Text, View } from 'react-native';

interface DailyGoalProgressProps {
  todaySwipes: number;
  dailyGoal: number;
  todayCompleted: boolean;
}

export function DailyGoalProgress({
  todaySwipes,
  dailyGoal,
  todayCompleted,
}: DailyGoalProgressProps) {
  const percent = Math.min(100, Math.round((todaySwipes / dailyGoal) * 100));

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Text style={styles.emoji}>🎯</Text>
          <Text style={styles.title}>Daily Declutter Goal</Text>
        </View>
        <Text style={styles.progressText}>
          {todaySwipes} / {dailyGoal}
        </Text>
      </View>

      {/* Progress Bar Container */}
      <View style={styles.barBackground}>
        <View
          style={[
            styles.barFill,
            { width: `${percent}%` },
            todayCompleted && styles.completedBarFill,
          ]}
        />
      </View>

      <Text style={styles.subtitle}>
        {todayCompleted
          ? '🎉 Daily goal completed! Streak preserved for today.'
          : `Swipe ${dailyGoal - todaySwipes} more photos today to keep your streak!`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emoji: {
    fontSize: 20,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  progressText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#38BDF8',
  },
  barBackground: {
    height: 12,
    backgroundColor: '#0F172A',
    borderRadius: 6,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#0EA5E9',
    borderRadius: 6,
  },
  completedBarFill: {
    backgroundColor: '#10B981',
  },
  subtitle: {
    fontSize: 13,
    color: '#94A3B8',
  },
});
