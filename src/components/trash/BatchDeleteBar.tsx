import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { formatBytes } from '../../services/trashService';

interface BatchDeleteBarProps {
  stagedCount: number;
  stagedBytes: number;
  deleting: boolean;
  onDeleteAll: () => void;
  onRestoreAll: () => void;
  isSelectMode?: boolean;
  selectedCount?: number;
  selectedBytes?: number;
  onToggleSelectMode?: () => void;
  onSelectAll?: () => void;
  onDeselectAll?: () => void;
  onDeleteSelected?: () => void;
  onRestoreSelected?: () => void;
}

export function BatchDeleteBar({
  stagedCount,
  stagedBytes,
  deleting,
  onDeleteAll,
  onRestoreAll,
  isSelectMode = false,
  selectedCount = 0,
  selectedBytes = 0,
  onToggleSelectMode,
  onSelectAll,
  onDeselectAll,
  onDeleteSelected,
  onRestoreSelected,
}: BatchDeleteBarProps) {
  const formattedTotalSize = formatBytes(stagedBytes);
  const formattedSelectedSize = formatBytes(selectedBytes);

  return (
    <View style={styles.container}>
      <View style={styles.infoRow}>
        {isSelectMode ? (
          <Text style={styles.infoText}>
            Selected: {selectedCount} ({formattedSelectedSize})
          </Text>
        ) : (
          <Text style={styles.infoText}>
            Total: <Text style={styles.highlightText}>{formattedTotalSize}</Text>
          </Text>
        )}

        <View style={styles.headerActions}>
          {isSelectMode ? (
            <>
              <Pressable
                style={({ pressed }) => [styles.smallButton, pressed && styles.pressed]}
                onPress={selectedCount === stagedCount ? onDeselectAll : onSelectAll}
              >
                <Text style={styles.actionText}>
                  {selectedCount === stagedCount ? 'Deselect All' : 'Select All'}
                </Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.smallButton, pressed && styles.pressed]}
                onPress={onToggleSelectMode}
              >
                <Text style={styles.cancelText}>Done</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Pressable
                style={({ pressed }) => [styles.smallButton, pressed && styles.pressed]}
                onPress={onToggleSelectMode}
                disabled={deleting || stagedCount === 0}
              >
                <Text style={styles.actionText}>Select Mode</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.restoreAllButton, pressed && styles.pressed]}
                onPress={onRestoreAll}
                disabled={deleting || stagedCount === 0}
              >
                <Text style={styles.restoreAllText}>Restore All</Text>
              </Pressable>
            </>
          )}
        </View>
      </View>

      {isSelectMode ? (
        <View style={styles.multiSelectActionRow}>
          <Pressable
            style={({ pressed }) => [
              styles.restoreSelectedButton,
              selectedCount === 0 && styles.disabledButton,
              pressed && selectedCount > 0 && styles.pressed,
            ]}
            onPress={onRestoreSelected}
            disabled={deleting || selectedCount === 0}
          >
            <Text style={styles.restoreSelectedText}>Restore Selected ({selectedCount})</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.deleteButton,
              styles.flexButton,
              selectedCount === 0 && styles.disabledButton,
              pressed && selectedCount > 0 && styles.pressed,
            ]}
            onPress={onDeleteSelected}
            disabled={deleting || selectedCount === 0}
          >
            {deleting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.deleteButtonText}>Delete Selected ({selectedCount})</Text>
            )}
          </Pressable>
        </View>
      ) : (
        <Pressable
          style={({ pressed }) => [
            styles.deleteButton,
            stagedCount === 0 && styles.disabledButton,
            pressed && stagedCount > 0 && styles.pressed,
          ]}
          onPress={onDeleteAll}
          disabled={deleting || stagedCount === 0}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${stagedCount} items from camera roll`}
        >
          {deleting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.deleteButtonText}>
              Delete All ({stagedCount} {stagedCount === 1 ? 'item' : 'items'})
            </Text>
          )}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    gap: 10,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoText: {
    fontSize: 14,
    color: '#94A3B8',
  },
  highlightText: {
    color: '#10B981',
    fontWeight: '700',
  },
  restoreAllButton: {
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  restoreAllText: {
    color: '#38BDF8',
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#DC2626',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.85,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  smallButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  actionText: {
    color: '#0EA5E9',
    fontSize: 13,
    fontWeight: '600',
  },
  cancelText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '600',
  },
  multiSelectActionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  restoreSelectedButton: {
    flex: 1,
    backgroundColor: '#334155',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restoreSelectedText: {
    color: '#38BDF8',
    fontSize: 13,
    fontWeight: '700',
  },
  flexButton: {
    flex: 1,
  },
});
