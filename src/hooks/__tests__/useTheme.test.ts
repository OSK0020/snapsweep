jest.mock('@/global.css', () => ({}), { virtual: true });

import { Colors } from '../../constants/theme';
import { useTheme } from '../use-theme';

// Mock useColorScheme hook
jest.mock('../use-color-scheme', () => ({
  useColorScheme: jest.fn(),
}));

const { useColorScheme } = require('../use-color-scheme');

describe('useTheme', () => {
  it('returns dark theme when color scheme is dark', () => {
    useColorScheme.mockReturnValue('dark');
    expect(useTheme()).toEqual(Colors.dark);
  });

  it('returns light theme when color scheme is light', () => {
    useColorScheme.mockReturnValue('light');
    expect(useTheme()).toEqual(Colors.light);
  });

  it('returns light theme safely when color scheme is null', () => {
    useColorScheme.mockReturnValue(null);
    expect(useTheme()).toEqual(Colors.light);
  });

  it('returns light theme safely when color scheme is undefined', () => {
    useColorScheme.mockReturnValue(undefined);
    expect(useTheme()).toEqual(Colors.light);
  });
});
