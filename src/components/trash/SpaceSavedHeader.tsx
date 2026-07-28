import { StyleSheet, Text, View } from 'react-native';
import { formatBytes } from '../../services/trashService';

interface SpaceSavedHeaderProps {
  stagedCount: number;
  stagedBytes: number;
}

export function SpaceSavedHeader({ stagedCount, stagedBytes }: SpaceSavedHeaderProps) {
  const formattedSize = formatBytes(stagedBytes);

  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Text style={styles.iconText}>🗑️</Text>
      </View>

      <View style={styles.textContainer}>
        <Text style={styles.title}>Staged Trash Queue</Text>
        <Text style={styles.subtitle}>
          {stagedCount} {stagedCount === 1 ? 'item' : 'items'} ready to delete •{' '}
          <Text style={styles.highlight}>{formattedSize}</Text> to be freed
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  iconText: {
    fontSize: 22,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#F8FAFC',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 13,
    color: '#94A3B8',
  },
  highlight: {
    color: '#10B981',
    fontWeight: '700',
  },
});
