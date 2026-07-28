import AsyncStorage from '@react-native-async-storage/async-storage';
import * as MediaLibrary from 'expo-media-library';
import { useCallback, useEffect, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';

const ONBOARDING_KEY = '@photo-declutter/onboarding-complete';

export type PermissionStatus = 'undetermined' | 'granted' | 'limited' | 'denied';

export function usePhotoPermissions() {
  const [permissionResponse, requestPermission] = MediaLibrary.usePermissions();
  const [status, setStatus] = useState<PermissionStatus>('undetermined');
  const [onboardingComplete, setOnboardingComplete] = useState<boolean | null>(null);

  const evaluatePermissionStatus = useCallback(
    (response: MediaLibrary.PermissionResponse | null): PermissionStatus => {
      if (!response) return 'undetermined';
      if (response.granted) {
        if (response.accessPrivileges === 'limited') return 'limited';
        return 'granted';
      }
      if (response.accessPrivileges === 'limited') return 'limited';
      if (response.status === MediaLibrary.PermissionStatus.DENIED) return 'denied';
      return 'undetermined';
    },
    [],
  );

  const checkPermissions = useCallback(async () => {
    const res = await MediaLibrary.getPermissionsAsync();
    setStatus(evaluatePermissionStatus(res));
  }, [evaluatePermissionStatus]);

  useEffect(() => {
    setStatus(evaluatePermissionStatus(permissionResponse));
  }, [permissionResponse, evaluatePermissionStatus]);

  // Load onboarding state from AsyncStorage
  useEffect(() => {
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
    const res = await requestPermission();
    const newStatus = evaluatePermissionStatus(res);
    setStatus(newStatus);
    return newStatus;
  };

  const completeOnboarding = async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    setOnboardingComplete(true);
  };

  return {
    status,
    permissionResponse,
    requestPhotoPermission,
    checkPermissions,
    onboardingComplete,
    completeOnboarding,
  };
}
