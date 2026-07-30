import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MonthPhotoGroup } from '../../services/calendarService';
import { useSwipeStore } from '../../store/useSwipeStore';

interface CalendarTimelineProps {
  monthGroups: MonthPhotoGroup[];
}

export function CalendarTimeline({ monthGroups }: CalendarTimelineProps) {
  const router = useRouter();
  const { setFilter } = useSwipeStore();

  const handleSelectMonth = (group: MonthPhotoGroup) => {
    setFilter(`month:${group.yearMonth}`);
    router.push('/(tabs)');
  };

  if (monthGroups.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.sectionTitle}>Monthly Time Machine</Text>
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitleIcon}>📅</Text>
          <Text style={styles.emptyTitleText}>No Monthly Groups Found</Text>
          <Text style={styles.emptySubtitleText}>
            Photos added to your gallery will automatically organize here by year and month.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Monthly Time Machine</Text>

      <View style={styles.timelineList}>
        {monthGroups.map((group) => {
          return (
            <Pressable
              key={group.yearMonth}
              style={({ pressed }) => [styles.monthCard, pressed && styles.pressed]}
              onPress={() => handleSelectMonth(group)}
            >
              {/* Cover Thumbnail */}
              <View style={styles.coverBox}>
                {group.coverUri ? (
                  <Image
                    source={{ uri: group.coverUri }}
                    style={styles.coverImage}
                    contentFit="cover"
                  />
                ) : (
                  <View style={styles.emptyCover}>
                    <Text style={styles.emptyIcon}>📅</Text>
                  </View>
                )}
              </View>

              {/* Month Details */}
              <View style={styles.monthContent}>
                <View style={styles.titleRow}>
                  <Text style={styles.monthTitle}>{group.displayMonth}</Text>
                  <View style={styles.sizeBadge}>
                    <Text style={styles.sizeText}>{group.formattedSize}</Text>
                  </View>
                </View>

                <Text style={styles.photoCountText}>
                  {group.totalAssets} {group.totalAssets === 1 ? 'photo' : 'photos'}
                </Text>

                {/* Declutter Progress Bar */}
                <View style={styles.progressRow}>
                  <View style={styles.barBackground}>
                    <View style={[styles.barFill, { width: `${group.percentDecluttered}%` }]} />
                  </View>
                  <Text style={styles.percentText}>{group.percentDecluttered}% Decluttered</Text>
                </View>
              </View>

              <Text style={styles.arrowIcon}>›</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  timelineList: {
    gap: 12,
  },
  monthCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 14,
  },
  coverBox: {
    width: 64,
    height: 64,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#0F172A',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  emptyCover: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 24,
  },
  monthContent: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  sizeBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#10B981',
  },
  sizeText: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: '700',
  },
  photoCountText: {
    fontSize: 13,
    color: '#94A3B8',
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  barBackground: {
    flex: 1,
    height: 6,
    backgroundColor: '#0F172A',
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#0EA5E9',
    borderRadius: 3,
  },
  percentText: {
    fontSize: 10,
    color: '#38BDF8',
    fontWeight: '600',
  },
  arrowIcon: {
    color: '#64748B',
    fontSize: 22,
    fontWeight: 'bold',
  },
  emptyCard: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
    gap: 8,
  },
  emptyTitleIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  emptyTitleText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  emptySubtitleText: {
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
});
