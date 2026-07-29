import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CalendarTimeline } from '../../components/calendar/CalendarTimeline';
import { groupPhotosByMonth, MonthPhotoGroup } from '../../services/calendarService';
import { fetchPaginatedPhotos } from '../../services/mediaLibrary';

import { SkeletonLoader } from '../../components/ui/SkeletonLoader';

export default function CalendarScreen() {
  const [monthGroups, setMonthGroups] = useState<MonthPhotoGroup[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCalendarData = useCallback(async () => {
    setLoading(true);
    try {
      const photosResult = await fetchPaginatedPhotos(300);
      const grouped = await groupPhotosByMonth(photosResult.assets);
      setMonthGroups(grouped);
    } catch (err) {
      console.error('Failed to load calendar data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadCalendarData();
    }, [loadCalendarData]),
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Calendar Timeline</Text>
        <Text style={styles.headerSubtitle}>Photos Sorted by Year & Month</Text>
      </View>

      {loading ? (
        <View style={styles.skeletonContainer}>
          {[1, 2, 3].map((key) => (
            <View key={key} style={styles.skeletonSection}>
              <SkeletonLoader
                height={24}
                width="40%"
                borderRadius={8}
                style={{ marginBottom: 12 }}
              />
              <SkeletonLoader height={160} borderRadius={16} />
            </View>
          ))}
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <CalendarTimeline monthGroups={monthGroups} />
        </ScrollView>
      )}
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
  loadingBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 14,
  },
  scrollContent: {
    padding: 16,
  },
  skeletonContainer: {
    padding: 16,
    gap: 16,
  },
  skeletonSection: {
    marginBottom: 8,
  },
});
