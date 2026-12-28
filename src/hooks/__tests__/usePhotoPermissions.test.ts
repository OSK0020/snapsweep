import { ExecutionEnvironment } from 'expo-constants';
import * as MediaLibrary from 'expo-media-library/legacy';
import { evaluatePermissionStatus, isAndroidExpoGoEnvironment } from '../usePhotoPermissions';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

describe('evaluatePermissionStatus', () => {
  it('returns undetermined when response is null', () => {
    expect(evaluatePermissionStatus(null)).toBe('undetermined');
  });

  it('returns granted when response.granted is true and accessPrivileges is all', () => {
    const mockResponse: MediaLibrary.PermissionResponse = {
      status: MediaLibrary.PermissionStatus.GRANTED,
      granted: true,
      expires: 'never',
      canAskAgain: true,
      accessPrivileges: 'all',
    };
    expect(evaluatePermissionStatus(mockResponse)).toBe('granted');
  });

  it('returns limited when response.granted is true and accessPrivileges is limited', () => {
    const mockResponse: MediaLibrary.PermissionResponse = {
      status: MediaLibrary.PermissionStatus.GRANTED,
      granted: true,
      expires: 'never',
      canAskAgain: true,
      accessPrivileges: 'limited',
    };
    expect(evaluatePermissionStatus(mockResponse)).toBe('limited');
  });

  it('REGRESSION TEST: returns denied when status === DENIED even if accessPrivileges is limited', () => {
    const mockResponse: MediaLibrary.PermissionResponse = {
      status: MediaLibrary.PermissionStatus.DENIED,
      granted: false,
      expires: 'never',
      canAskAgain: true,
      accessPrivileges: 'limited',
    };
    expect(evaluatePermissionStatus(mockResponse)).toBe('denied');
  });

  it('returns denied when status === DENIED and granted is false', () => {
    const mockResponse: MediaLibrary.PermissionResponse = {
      status: MediaLibrary.PermissionStatus.DENIED,
      granted: false,
      expires: 'never',
      canAskAgain: true,
      accessPrivileges: 'none',
    };
    expect(evaluatePermissionStatus(mockResponse)).toBe('denied');
  });
});

describe('isAndroidExpoGoEnvironment', () => {
  it('returns true only on Android running inside Expo Go (StoreClient)', () => {
    expect(isAndroidExpoGoEnvironment('android', ExecutionEnvironment.StoreClient)).toBe(true);
  });

  it('returns false on iOS running inside Expo Go (full iOS gallery access)', () => {
    expect(isAndroidExpoGoEnvironment('ios', ExecutionEnvironment.StoreClient)).toBe(false);
  });

  it('returns false on Android standalone / bare APK builds', () => {
    expect(isAndroidExpoGoEnvironment('android', ExecutionEnvironment.Standalone)).toBe(false);
    expect(isAndroidExpoGoEnvironment('android', ExecutionEnvironment.Bare)).toBe(false);
  });

  it('returns false on iOS standalone builds and web', () => {
    expect(isAndroidExpoGoEnvironment('ios', ExecutionEnvironment.Standalone)).toBe(false);
    expect(isAndroidExpoGoEnvironment('web', ExecutionEnvironment.Bare)).toBe(false);
  });
});
