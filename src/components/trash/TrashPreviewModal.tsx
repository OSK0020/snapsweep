import { Image } from 'expo-image';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatBytes, StagedTrashItem } from '../../services/trashService';

interface TrashPreviewModalProps {
  item: StagedTrashItem | null;
  visible: boolean;
  onClose: () => void;
  onRestore: (assetId: string) => void;
}

export function TrashPreviewModal({ item, visible, onClose, onRestore }: TrashPreviewModalProps) {
  if (!item) return null;

  const uri = item.asset?.uri || `ph://${item.assetId}`;
  const formattedSize = formatBytes(item.fileSizeBytes || 2500000);

  const handleRestore = () => {
    onRestore(item.assetId);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Staged Photo Detail</Text>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeText}>✕</Text>
          </Pressable>
        </View>

        <View style={styles.imageContainer}>
          <Image source={{ uri }} style={styles.image} contentFit="contain" />
        </View>

        <View style={styles.footer}>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Size:</Text>
            <Text style={styles.metaValue}>{formattedSize}</Text>
          </View>

          <View style={styles.buttonRow}>
            <Pressable
              style={({ pressed }) => [styles.restoreButton, pressed && styles.pressed]}
              onPress={handleRestore}
            >
              <Text style={styles.restoreText}>Restore to Library</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  headerTitle: {
    fontSize: 18,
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
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  footer: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    gap: 14,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaLabel: {
    color: '#94A3B8',
    fontSize: 14,
  },
  metaValue: {
    color: '#10B981',
    fontSize: 15,
    fontWeight: '700',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  restoreButton: {
    flex: 1,
    backgroundColor: '#0EA5E9',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  restoreText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
});
