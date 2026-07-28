import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePhotoPermissions } from '../../hooks/usePhotoPermissions';

export default function PermissionExplainerScreen() {
  const router = useRouter();
  const { requestPhotoPermission } = usePhotoPermissions();
  const [loading, setLoading] = useState(false);

  const handleRequestAccess = async () => {
    setLoading(true);
    try {
      await requestPhotoPermission();
      router.replace('/(onboarding)/permission-result');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Photo Library Access</Text>

        <Text style={styles.subtitle}>
          To let you swipe and clean your camera roll, Photo Declutter requires access to your
          photos and videos.
        </Text>

        <View style={styles.cardGroup}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>🔒 100% Local Processing</Text>
            <Text style={styles.cardText}>
              Your photos are analyzed locally on your device. Zero data is uploaded to external
              servers.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>⚡ Full Control</Text>
            <Text style={styles.cardText}>
              Swiping stages items in your trash queue. Deletion is only confirmed when you
              explicitly hit Delete All.
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          onPress={handleRequestAccess}
          disabled={loading}
          accessibilityRole="button"
          accessibilityLabel="Grant photo library access"
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Grant Access</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#F8FAFC',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  cardGroup: {
    gap: 16,
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 6,
  },
  cardText: {
    fontSize: 14,
    color: '#94A3B8',
    lineHeight: 20,
  },
  footer: {
    paddingBottom: 16,
  },
  button: {
    backgroundColor: '#0EA5E9',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
});
