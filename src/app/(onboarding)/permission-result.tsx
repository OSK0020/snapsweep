import * as MediaLibrary from 'expo-media-library/legacy';
import { useRouter } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePhotoPermissions } from '../../hooks/usePhotoPermissions';

export default function PermissionResultScreen() {
  const router = useRouter();
  const { status, completeOnboarding } = usePhotoPermissions();

  const handleContinue = async () => {
    await completeOnboarding();
    router.replace('/(tabs)');
  };

  const handleOpenSettings = () => {
    Linking.openSettings();
  };

  const handleSelectMorePhotos = async () => {
    await MediaLibrary.presentPermissionsPickerAsync();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {status === 'granted' && (
          <>
            <View style={styles.iconCircle}>
              <Text style={styles.iconText}>✅</Text>
            </View>
            <Text style={styles.title}>Full Access Granted</Text>
            <Text style={styles.subtitle}>
              You&apos;re all set! Your entire camera roll is ready for fast, local decluttering.
            </Text>
          </>
        )}

        {status === 'limited' && (
          <>
            <View style={styles.iconCircle}>
              <Text style={styles.iconText}>⚡</Text>
            </View>
            <Text style={styles.title}>Limited Access Granted</Text>
            <Text style={styles.subtitle}>
              You granted access to selected photos. You can choose more photos at any time or
              proceed with your current selection.
            </Text>

            <Pressable
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.buttonPressed]}
              onPress={handleSelectMorePhotos}
            >
              <Text style={styles.secondaryButtonText}>Select More Photos</Text>
            </Pressable>
          </>
        )}

        {status === 'denied' && (
          <>
            <View style={styles.iconCircle}>
              <Text style={styles.iconText}>⚠️</Text>
            </View>
            <Text style={styles.title}>Photo Access Denied</Text>
            <Text style={styles.subtitle}>
              Photo Declutter requires photo access to function. Please open Settings and enable
              Photo access.
            </Text>

            <Pressable
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.buttonPressed]}
              onPress={handleOpenSettings}
            >
              <Text style={styles.secondaryButtonText}>Open Device Settings</Text>
            </Pressable>
          </>
        )}
      </View>

      <View style={styles.footer}>
        {status !== 'denied' ? (
          <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
            onPress={handleContinue}
          >
            <Text style={styles.buttonText}>Start Decluttering</Text>
          </Pressable>
        ) : (
          <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
            onPress={handleOpenSettings}
          >
            <Text style={styles.buttonText}>Open Settings</Text>
          </Pressable>
        )}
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
    alignItems: 'center',
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#334155',
  },
  iconText: {
    fontSize: 36,
  },
  title: {
    fontSize: 26,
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
    maxWidth: 320,
    marginBottom: 24,
  },
  secondaryButton: {
    backgroundColor: '#1E293B',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#38BDF8',
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#38BDF8',
    fontSize: 15,
    fontWeight: '600',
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
