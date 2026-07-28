import { Dimensions, StyleSheet, Text, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { StreakState } from '../../services/streakService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - 72;
const CHART_HEIGHT = 120;

interface SwipeVolumeChartProps {
  streak: StreakState;
}

export function SwipeVolumeChart({ streak }: SwipeVolumeChartProps) {
  const days = streak.last7Days;
  const maxVolume = Math.max(10, ...days.map((d) => d.swipes));

  const barWidth = 16;
  const gap = (CHART_WIDTH - days.length * barWidth) / (days.length - 1);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Swipe Volume (Last 7 Days)</Text>
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#10B981' }]} />
            <Text style={styles.legendText}>Kept</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#EF4444' }]} />
            <Text style={styles.legendText}>Trashed</Text>
          </View>
        </View>
      </View>

      <View style={styles.chartContainer}>
        <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
          {days.map((day, i) => {
            const x = i * (barWidth + gap);
            const totalH = (day.swipes / maxVolume) * (CHART_HEIGHT - 20);
            const keptH = day.swipes > 0 ? (day.kept / day.swipes) * totalH : 0;
            const trashedH = totalH - keptH;

            return (
              <View key={day.date}>
                {/* Trashed Part (Red) */}
                {trashedH > 0 && (
                  <Rect
                    x={x}
                    y={CHART_HEIGHT - totalH}
                    width={barWidth}
                    height={trashedH}
                    fill="#EF4444"
                    rx={3}
                  />
                )}

                {/* Kept Part (Green) */}
                {keptH > 0 && (
                  <Rect
                    x={x}
                    y={CHART_HEIGHT - keptH}
                    width={barWidth}
                    height={keptH}
                    fill="#10B981"
                    rx={3}
                  />
                )}
              </View>
            );
          })}
        </Svg>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  legendRow: {
    flexDirection: 'row',
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
    color: '#94A3B8',
  },
  chartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
  },
});
