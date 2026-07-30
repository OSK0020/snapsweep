import { useRouter, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View, LogBox } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ExpoGoNoticeModal } from '../components/ui/ExpoGoNoticeModal';
import { getExpoDatabase } from '../db/expoAdapter';
import { initializeSchema } from '../db/schema';
import { usePhotoPermissions } from '../hooks/usePhotoPermissions';

// Completely suppress all Expo / React Native LogBox developer warning popups and banners from user screen
LogBox.ignoreAllLogs(true);

export default function RootLayout() {
  const router = useRouter();
  const { status, onboardingComplete, isExpoGoRestricted } = usePhotoPermissions();
  const [dbReady, setDbReady] = useState(false);
  const [noticeDismissed, setNoticeDismissed] = useState(false);

  useEffect(() => {
    async function setupDb() {
      try {
        const db = await getExpoDatabase();
        await initializeSchema(db);
        setDbReady(true);
      } catch (err) {
        console.error('Failed to initialize database:', err);
        setDbReady(true);
      }
    }
    setupDb();
  }, []);

  const isAccessGranted = status === 'granted' || status === 'limited';
  const shouldShowOnboarding = !onboardingComplete || !isAccessGranted;

  useEffect(() => {
    if (dbReady && onboardingComplete !== null) {
      if (shouldShowOnboarding) {
        router.replace('/(onboarding)/welcome');
      } else {
        router.replace('/(tabs)');
      }
    }
  }, [dbReady, onboardingComplete, shouldShowOnboarding, router]);

  if (!dbReady || onboardingComplete === null) {
    return (
      <GestureHandlerRootView style={styles.root}>
        <SafeAreaProvider style={styles.loadingContainer}>
          <View style={styles.loadingInner}>
            <ActivityIndicator size="large" color="#0EA5E9" />
          </View>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider style={styles.container}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0F172A' } }}>
          <Stack.Screen name="(onboarding)" />
          <Stack.Screen name="(tabs)" />
        </Stack>
        <ExpoGoNoticeModal
          visible={isExpoGoRestricted && !noticeDismissed}
          onDismiss={() => setNoticeDismissed(true)}
        />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  loadingInner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
