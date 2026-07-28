import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { formatBytes } from '../../services/trashService';

interface BatchDeleteBarProps {
  stagedCount: number;
  stagedBytes: number;
  deleting: boolean;
  onDeleteAll: () => void;
  onRestoreAll: () => void;
}

export function BatchDeleteBar({
  stagedCount,
  stagedBytes,
  deleting,
  onDeleteAll,
  onRestoreAll,
}: BatchDeleteBarProps) {
  const formattedSize = formatBytes(stagedBytes);

  return (
    <View style={styles.container}>
      <View style={styles.infoRow}>
        <Text style={styles.infoText}>
          Total: <Text style={styles.highlightText}>{formattedSize}</Text>
        </Text>

        <Pressable
          style={({ pressed }) => [styles.restoreAllButton, pressed && styles.pressed]}
          onPress={onRestoreAll}
          disabled={deleting || stagedCount === 0}
        >
          <Text style={styles.restoreAllText}>Restore All</Text>
        </Pressable>
      </View>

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
});
