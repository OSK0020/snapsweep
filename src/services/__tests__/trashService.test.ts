import { formatBytes } from '../trashService';

describe('trashService Unit Tests', () => {
  test('formatBytes correctly formats byte sizes to KB, MB, and GB', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(500)).toBe('500 B');
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(1572864)).toBe('1.5 MB');
    expect(formatBytes(1073741824)).toBe('1 GB');
  });
});
