import AsyncStorage from '@react-native-async-storage/async-storage';
import * as MediaLibrary from 'expo-media-library/legacy';
import { useCallback, useEffect, useState } from 'react';
import { Platform, AppState, AppStateStatus, Linking } from 'react-native';

import Constants, { ExecutionEnvironment } from 'expo-constants';

const ONBOARDING_KEY = '@photo-declutter/onboarding-complete';

export function isAndroidExpoGoEnvironment(
  platformOS: string = Platform.OS,
  executionEnvironment: ExecutionEnvironment | undefined = Constants.executionEnvironment,
): boolean {
  return platformOS === 'android' && executionEnvironment === ExecutionEnvironment.StoreClient;
}

const isAndroidExpoGo = isAndroidExpoGoEnvironment();

export type PermissionStatus = 'undetermined' | 'granted' | 'limited' | 'denied';

export function evaluatePermissionStatus(
  response: MediaLibrary.PermissionResponse | null,
): PermissionStatus {
  if (!response) return 'undetermined';
  if (response.status === MediaLibrary.PermissionStatus.DENIED) return 'denied';
  if (response.granted) {
    if (response.accessPrivileges === 'limited') return 'limited';
    return 'granted';
  }
  if (response.accessPrivileges === 'limited') return 'limited';
  return 'undetermined';
}

export function usePhotoPermissions() {
  const [permissionResponse, setPermissionResponse] =
    useState<MediaLibrary.PermissionResponse | null>(null);
  const [status, setStatus] = useState<PermissionStatus>(
    isAndroidExpoGo ? 'granted' : 'undetermined',
  );
  const [isExpoGoRestricted, setIsExpoGoRestricted] = useState(isAndroidExpoGo);
  const [onboardingComplete, setOnboardingComplete] = useState<boolean | null>(
    isAndroidExpoGo ? true : null,
  );

  const checkPermissions = useCallback(async () => {
    if (isAndroidExpoGo) {
      // Android 13+ Expo Go restricts MediaLibrary access: enter preview mode directly
      setIsExpoGoRestricted(true);
      setStatus('granted');
      return;
    }

    try {
      const res = await MediaLibrary.getPermissionsAsync(false, ['photo', 'video']);
      setPermissionResponse(res);
      setStatus(evaluatePermissionStatus(res));
      setIsExpoGoRestricted(false);
    } catch {
      setIsExpoGoRestricted(true);
      setStatus('granted');
    }
  }, []);

  // Check permissions on initial mount (never calls native MediaLibrary on Android Expo Go)
  useEffect(() => {
    checkPermissions();
  }, [checkPermissions]);

  // Load onboarding state from AsyncStorage
  useEffect(() => {
    if (isAndroidExpoGo) {
      setOnboardingComplete(true);
      return;
    }

    AsyncStorage.getItem(ONBOARDING_KEY)
      .then((val) => {
        setOnboardingComplete(val === 'true');
      })
      .catch(() => {
        setOnboardingComplete(false);
      });
  }, []);

  // Re-check permissions when app comes to foreground
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        checkPermissions();
      }
    });
    return () => {
      subscription.remove();
    };
  }, [checkPermissions]);

  const requestPhotoPermission = async (): Promise<PermissionStatus> => {
    if (isAndroidExpoGo) {
      setStatus('granted');
      return 'granted';
    }
    try {
      const res = await MediaLibrary.requestPermissionsAsync(false, ['photo', 'video']);
      setPermissionResponse(res);
      const newStatus = evaluatePermissionStatus(res);
      setStatus(newStatus);
      return newStatus;
    } catch {
      setIsExpoGoRestricted(true);
      setStatus('granted');
      return 'granted';
    }
  };

  const openAppSettings = async () => {
    await Linking.openSettings();
  };

  const completeOnboarding = async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    setOnboardingComplete(true);
  };

  return {
    status,
    permissionResponse,
    isExpoGoRestricted,
    requestPhotoPermission,
    checkPermissions,
    openAppSettings,
    onboardingComplete,
    completeOnboarding,
  };
}
