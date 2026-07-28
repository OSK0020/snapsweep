import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StorageHogItem } from '../../services/storageHogService';
import { useSwipeStore } from '../../store/useSwipeStore';

interface StorageHogsCardProps {
  items: StorageHogItem[];
}

export function StorageHogsCard({ items }: StorageHogsCardProps) {
  const router = useRouter();
  const { setFilter } = useSwipeStore();

  const handleDeclutterLargeVideos = () => {
    setFilter('large_videos');
    router.push('/(tabs)');
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleGroup}>
          <Text style={styles.emoji}>📦</Text>
          <Text style={styles.title}>Top Storage Hogs</Text>
        </View>

        <Pressable
          style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
          onPress={handleDeclutterLargeVideos}
        >
          <Text style={styles.actionText}>Declutter All</Text>
        </Pressable>
      </View>

      <View style={styles.itemsList}>
        {items.map((item) => (
          <View key={item.asset.id} style={styles.itemRow}>
            <Image source={{ uri: item.asset.uri }} style={styles.thumbnail} contentFit="cover" />

            <View style={styles.itemInfo}>
              <Text style={styles.itemTitle} numberOfLines={1}>
                {item.isLargeVideo ? '🎬 Video File' : '📷 High-Res Photo'}
              </Text>
              <Text style={styles.itemMeta}>
                {item.asset.width} × {item.asset.height}
              </Text>
            </View>

            <View style={styles.sizeBadge}>
              <Text style={styles.sizeText}>{item.formattedSize}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 22,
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
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emoji: {
    fontSize: 20,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  actionButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  actionText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: '700',
  },
  itemsList: {
    gap: 10,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 10,
    gap: 12,
  },
  thumbnail: {
    width: 44,
    height: 44,
    borderRadius: 10,
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  itemMeta: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  sizeBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  sizeText: {
    color: '#F59E0B',
    fontSize: 12,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
});
