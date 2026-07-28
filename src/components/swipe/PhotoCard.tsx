import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { PhotoAsset } from '../../types/photo';

interface PhotoCardProps {
  asset: PhotoAsset;
  scale?: number;
}

export function PhotoCard({ asset }: PhotoCardProps) {
  const formattedDate = new Date(asset.creationDate).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <View style={styles.card}>
      <Image
        source={{ uri: asset.uri }}
        style={styles.image}
        contentFit="cover"
        cachePolicy="memory-disk"
        recyclingKey={asset.id}
        transition={150}
      />

      {asset.type === 'video' && (
        <View style={styles.videoBadge}>
          <Text style={styles.videoBadgeText}>
            ▶ Video {asset.durationSec ? `${asset.durationSec}s` : ''}
          </Text>
        </View>
      )}

      {asset.isScreenshot && (
        <View style={styles.screenshotBadge}>
          <Text style={styles.screenshotBadgeText}>Screenshot</Text>
        </View>
      )}

      {asset.isFavoriteNative && (
        <View style={styles.favoriteBadge}>
          <Text style={styles.favoriteBadgeText}>❤️ Favorite</Text>
        </View>
      )}

      <View style={styles.metadataFooter}>
        <Text style={styles.dateText}>{formattedDate}</Text>
        <Text style={styles.resolutionText}>
          {asset.width} × {asset.height}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    height: '100%',
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    elevation: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  videoBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  videoBadgeText: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '600',
  },
  screenshotBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#0EA5E9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  screenshotBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  favoriteBadge: {
    position: 'absolute',
    top: 56,
    right: 16,
    backgroundColor: '#E11D48',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  favoriteBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  metadataFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '600',
  },
  resolutionText: {
    color: '#94A3B8',
    fontSize: 13,
  },
});
