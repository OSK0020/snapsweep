import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CategorizedAlbum, fetchDeviceAlbums } from '../../services/albumService';
import { useSwipeStore } from '../../store/useSwipeStore';

import { SkeletonLoader } from '../../components/ui/SkeletonLoader';

export default function AlbumsScreen() {
  const router = useRouter();
  const { setFilter } = useSwipeStore();
  const [albums, setAlbums] = useState<CategorizedAlbum[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAlbums() {
      setLoading(true);
      try {
        const data = await fetchDeviceAlbums();
        setAlbums(data);
      } catch (err) {
        console.error('Failed to load albums:', err);
      } finally {
        setLoading(false);
      }
    }
    loadAlbums();
  }, []);

  const handleSelectAlbum = (album: CategorizedAlbum) => {
    setFilter(`album:${album.id}`);
    router.push('/(tabs)');
  };

  const renderAlbumCard = ({ item }: { item: CategorizedAlbum }) => (
    <Pressable
      style={({ pressed }) => [styles.albumCard, pressed && styles.pressed]}
      onPress={() => handleSelectAlbum(item)}
    >
      <View style={styles.coverContainer}>
        {item.coverUri ? (
          <Image source={{ uri: item.coverUri }} style={styles.coverImage} contentFit="cover" />
        ) : (
          <View style={styles.placeholderCover}>
            <Text style={styles.categoryIcon}>{item.categoryIcon}</Text>
          </View>
        )}
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{item.assetCount}</Text>
        </View>
      </View>

      <View style={styles.albumMeta}>
        <Text style={styles.albumTitle} numberOfLines={1}>
          {item.title}
        </Text>

        <View style={styles.categoryBadge}>
          <Text style={styles.categoryBadgeText}>
            {item.categoryIcon} {item.categoryLabel}
          </Text>
        </View>
      </View>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Gallery Albums</Text>
        <Text style={styles.headerSubtitle}>Categorized Photo & Video Collections</Text>
      </View>

      {loading ? (
        <View style={styles.skeletonGrid}>
          {[1, 2, 3, 4].map((key) => (
            <View key={key} style={styles.skeletonCard}>
              <SkeletonLoader height={140} borderRadius={16} />
              <SkeletonLoader height={20} width="70%" borderRadius={6} style={{ marginTop: 8 }} />
            </View>
          ))}
        </View>
      ) : (
        <FlatList
          data={albums}
          keyExtractor={(item) => item.id}
          numColumns={2}
          renderItem={renderAlbumCard}
          contentContainerStyle={styles.listContainer}
        />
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
  listContainer: {
    padding: 16,
    gap: 16,
  },
  albumCard: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#334155',
    marginRight: 8,
    marginBottom: 8,
  },
  coverContainer: {
    height: 140,
    backgroundColor: '#0F172A',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  placeholderCover: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryIcon: {
    fontSize: 36,
  },
  countBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  countText: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '700',
  },
  albumMeta: {
    padding: 12,
    gap: 6,
  },
  albumTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  categoryBadge: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  categoryBadgeText: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  skeletonGrid: {
    padding: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  skeletonCard: {
    width: '48%',
    marginRight: '4%',
    marginBottom: 16,
  },
});
