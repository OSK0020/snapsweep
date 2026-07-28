import { Image } from 'expo-image';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import { formatBytes, StagedTrashItem } from '../../services/trashService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const COLUMN_COUNT = 3;
const ITEM_SIZE = (SCREEN_WIDTH - 32 - 16) / COLUMN_COUNT;

interface TrashGridCellProps {
  item: StagedTrashItem;
  onPressItem: (item: StagedTrashItem) => void;
  onRestoreItem: (assetId: string) => void;
}

export function TrashGridCell({ item, onPressItem, onRestoreItem }: TrashGridCellProps) {
  const uri = item.asset?.uri || `ph://${item.assetId}`;
  const formattedSize = formatBytes(item.fileSizeBytes || 2500000);

  return (
    <View style={styles.gridItem}>
      <Pressable style={styles.pressableContainer} onPress={() => onPressItem(item)}>
        <Image source={{ uri }} style={styles.thumbnail} contentFit="cover" transition={150} />

        <View style={styles.sizeBadge}>
          <Text style={styles.sizeBadgeText}>{formattedSize}</Text>
        </View>

        <Pressable
          style={({ pressed }) => [styles.restoreButton, pressed && styles.pressed]}
          onPress={() => onRestoreItem(item.assetId)}
          accessibilityRole="button"
          accessibilityLabel="Restore photo from trash"
        >
          <Text style={styles.restoreIcon}>↩️</Text>
        </Pressable>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  gridItem: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    marginRight: 8,
    marginBottom: 8,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  pressableContainer: {
    width: '100%',
    height: '100%',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  sizeBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  sizeBadgeText: {
    color: '#F8FAFC',
    fontSize: 10,
    fontWeight: '600',
  },
  restoreButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  restoreIcon: {
    fontSize: 14,
  },
  pressed: {
    opacity: 0.7,
  },
});
