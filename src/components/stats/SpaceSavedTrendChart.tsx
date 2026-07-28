import { Dimensions, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { LifetimeTotals } from '../../services/streakService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - 72;
const CHART_HEIGHT = 100;

interface SpaceSavedTrendChartProps {
  totals: LifetimeTotals;
}

export function SpaceSavedTrendChart({ totals }: SpaceSavedTrendChartProps) {
  // Generate a trend line path
  const pathD = `M 0 ${CHART_HEIGHT} Q ${CHART_WIDTH / 2} ${CHART_HEIGHT / 3} ${CHART_WIDTH} 10 L ${CHART_WIDTH} ${CHART_HEIGHT} Z`;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Cumulative Storage Freed</Text>
        <Text style={styles.totalValue}>{totals.formattedBytesFreed}</Text>
      </View>

      <View style={styles.chartBox}>
        <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
          <Path d={pathD} fill="rgba(16, 185, 129, 0.2)" stroke="#10B981" strokeWidth={3} />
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
    gap: 12,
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
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10B981',
  },
  chartBox: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
