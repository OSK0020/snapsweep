import { StyleSheet, Text, View } from 'react-native';
import { StreakState } from '../../services/streakService';

interface StreakCalendarProps {
  streak: StreakState;
}

export function StreakCalendar({ streak }: StreakCalendarProps) {
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Weekly Streak Activity</Text>
        {streak.freezesRemaining > 0 ? (
          <View style={styles.freezeBadge}>
            <Text style={styles.freezeText}>❄️ 1 Freeze Available</Text>
          </View>
        ) : (
          <View style={[styles.freezeBadge, styles.usedFreezeBadge]}>
            <Text style={styles.usedFreezeText}>❄️ Freeze Used This Week</Text>
          </View>
        )}
      </View>

      <View style={styles.weekRow}>
        {streak.last7Days.map((day) => {
          const dateObj = new Date(day.date);
          const dayName = dayNames[dateObj.getDay()];

          return (
            <View key={day.date} style={styles.dayCol}>
              <Text style={styles.dayLabel}>{dayName}</Text>
              <View
                style={[styles.statusCircle, day.goalMet ? styles.metCircle : styles.missedCircle]}
              >
                <Text style={styles.statusText}>{day.goalMet ? '✓' : '•'}</Text>
              </View>
              <Text style={styles.swipeCountText}>{day.swipes}</Text>
            </View>
          );
        })}
      </View>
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
    gap: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  freezeBadge: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#38BDF8',
  },
  freezeText: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '700',
  },
  usedFreezeBadge: {
    backgroundColor: 'rgba(148, 163, 184, 0.15)',
    borderColor: '#64748B',
  },
  usedFreezeText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  dayCol: {
    alignItems: 'center',
    gap: 6,
  },
  dayLabel: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
  },
  statusCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  metCircle: {
    backgroundColor: '#10B981',
  },
  missedCircle: {
    backgroundColor: '#334155',
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  swipeCountText: {
    fontSize: 11,
    color: '#64748B',
  },
});
