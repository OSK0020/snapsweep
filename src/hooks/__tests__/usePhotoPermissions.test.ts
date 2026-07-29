import * as MediaLibrary from 'expo-media-library';
import { evaluatePermissionStatus } from '../usePhotoPermissions';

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
