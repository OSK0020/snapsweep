import AsyncStorage from '@react-native-async-storage/async-storage';
import * as MediaLibrary from 'expo-media-library';
import { useCallback, useEffect, useState } from 'react';
import { Platform, AppState, AppStateStatus, Linking } from 'react-native';

import Constants, { ExecutionEnvironment } from 'expo-constants';

const ONBOARDING_KEY = '@photo-declutter/onboarding-complete';
const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
const isAndroid = Platform.OS === 'android';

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
  const [permissionResponse, requestPermission] = MediaLibrary.usePermissions({
    granularPermissions: ['photo', 'video'],
  });
  const [status, setStatus] = useState<PermissionStatus>('undetermined');
  const [isExpoGoRestricted, setIsExpoGoRestricted] = useState(false);
  const [onboardingComplete, setOnboardingComplete] = useState<boolean | null>(null);

  const checkPermissions = useCallback(async () => {
    if (isAndroid || isExpoGo) {
      // Android auto-detection: skip all questions and enter preview mode instantly
      setIsExpoGoRestricted(true);
      setStatus('granted');
      return;
    }

    try {
      const res = await MediaLibrary.getPermissionsAsync(false, ['photo', 'video']);
      setStatus(evaluatePermissionStatus(res));
      setIsExpoGoRestricted(false);
    } catch (err: any) {
      setIsExpoGoRestricted(true);
      setStatus('granted');
    }
  }, []);

  useEffect(() => {
    if (permissionResponse) {
      setStatus(evaluatePermissionStatus(permissionResponse));
    }
  }, [permissionResponse]);

  // Load onboarding state from AsyncStorage
  useEffect(() => {
    if (isAndroid || isExpoGo) {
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
    if (isAndroid || isExpoGo) {
      setStatus('granted');
      return 'granted';
    }
    try {
      const res = await requestPermission();
      const newStatus = evaluatePermissionStatus(res);
      setStatus(newStatus);
      return newStatus;
    } catch (err: any) {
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
