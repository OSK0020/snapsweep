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
  isSelectMode?: boolean;
  isSelected?: boolean;
  onToggleSelect?: (assetId: string) => void;
  onLongPressItem?: (item: StagedTrashItem) => void;
}

export function TrashGridCell({
  item,
  onPressItem,
  onRestoreItem,
  isSelectMode = false,
  isSelected = false,
  onToggleSelect,
  onLongPressItem,
}: TrashGridCellProps) {
  const uri = item.asset?.uri || `ph://${item.assetId}`;
  const formattedSize = formatBytes(item.fileSizeBytes || 2500000);

  const handleCellPress = () => {
    if (isSelectMode && onToggleSelect) {
      onToggleSelect(item.assetId);
    } else {
      onPressItem(item);
    }
  };

  return (
    <View style={[styles.gridItem, isSelected && styles.selectedGridItem]}>
      <Pressable
        style={styles.pressableContainer}
        onPress={handleCellPress}
        onLongPress={() => onLongPressItem && onLongPressItem(item)}
      >
        <Image source={{ uri }} style={styles.thumbnail} contentFit="cover" transition={150} />

        <View style={styles.sizeBadge}>
          <Text style={styles.sizeBadgeText}>{formattedSize}</Text>
        </View>

        {isSelectMode ? (
          <View style={[styles.selectBadge, isSelected && styles.selectedBadge]}>
            <Text style={styles.selectBadgeText}>{isSelected ? '✓' : ''}</Text>
          </View>
        ) : (
          <Pressable
            style={({ pressed }) => [styles.restoreButton, pressed && styles.pressed]}
            onPress={() => onRestoreItem(item.assetId)}
            accessibilityRole="button"
            accessibilityLabel="Restore photo from trash"
          >
            <Text style={styles.restoreIcon}>↩️</Text>
          </Pressable>
        )}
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
  selectedGridItem: {
    borderColor: '#0EA5E9',
    borderWidth: 2,
  },
  selectBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedBadge: {
    backgroundColor: '#0EA5E9',
    borderColor: '#0EA5E9',
  },
  selectBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
});
