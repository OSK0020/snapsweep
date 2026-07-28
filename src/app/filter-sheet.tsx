import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FilterType } from '../services/filterEngine';
import { useSwipeStore } from '../store/useSwipeStore';

export default function FilterSheetModal() {
  const router = useRouter();
  const { filter, setFilter } = useSwipeStore();

  const options: { id: FilterType; label: string; icon: string; description: string }[] = [
    {
      id: 'all',
      label: 'All Photos & Videos',
      icon: '🖼️',
      description: 'Swipe through your entire photo library',
    },
    {
      id: 'screenshots',
      label: 'Screenshots',
      icon: '📱',
      description: 'Quickly delete receipts and temporary snapshots',
    },
    {
      id: 'large_videos',
      label: 'Large Videos',
      icon: '🎥',
      description: 'Clean up video files taking significant space',
    },
    {
      id: 'on_this_day',
      label: 'On This Day',
      icon: '📅',
      description: 'Memories taken on this calendar date in prior years',
    },
    {
      id: 'favorites',
      label: 'Favorites',
      icon: '❤️',
      description: 'Review your favorited items',
    },
  ];

  const handleSelectFilter = (selected: FilterType) => {
    setFilter(selected);
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Filter Photo Stack</Text>
        <Pressable onPress={() => router.back()} style={styles.closeButton}>
          <Text style={styles.closeText}>✕</Text>
        </Pressable>
      </View>

      <View style={styles.optionsList}>
        {options.map((opt) => {
          const isSelected = filter === opt.id;
          return (
            <Pressable
              key={opt.id}
              style={({ pressed }) => [
                styles.optionItem,
                isSelected && styles.optionSelected,
                pressed && styles.pressed,
              ]}
              onPress={() => handleSelectFilter(opt.id)}
            >
              <Text style={styles.optionIcon}>{opt.icon}</Text>
              <View style={styles.optionContent}>
                <Text style={[styles.optionLabel, isSelected && styles.selectedLabel]}>
                  {opt.label}
                </Text>
                <Text style={styles.optionDesc}>{opt.description}</Text>
              </View>
              {isSelected && <Text style={styles.checkIcon}>✓</Text>}
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingTop: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#F8FAFC',
  },
  closeButton: {
    padding: 8,
  },
  closeText: {
    color: '#94A3B8',
    fontSize: 20,
    fontWeight: 'bold',
  },
  optionsList: {
    gap: 12,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  optionSelected: {
    borderColor: '#0EA5E9',
    backgroundColor: 'rgba(14, 165, 233, 0.12)',
  },
  optionIcon: {
    fontSize: 26,
    marginRight: 16,
  },
  optionContent: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 4,
  },
  selectedLabel: {
    color: '#38BDF8',
  },
  optionDesc: {
    fontSize: 13,
    color: '#94A3B8',
  },
  checkIcon: {
    fontSize: 18,
    color: '#38BDF8',
    fontWeight: 'bold',
  },
  pressed: {
    opacity: 0.8,
  },
});
