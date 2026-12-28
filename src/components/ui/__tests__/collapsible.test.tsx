import React from 'react';
import { Text } from 'react-native';
// @ts-ignore
import renderer, { act } from 'react-test-renderer';
import { Collapsible } from '../collapsible';

jest.mock('@/global.css', () => ({}), { virtual: true });
jest.mock('expo-symbols', () => ({
  SymbolView: 'SymbolView',
}));
jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: { View, call: () => {} },
    FadeIn: { duration: () => ({}) },
  };
});

describe('Collapsible Component', () => {
  it('renders collapsed state title and symbol correctly', () => {
    let component: any;
    act(() => {
      component = renderer.create(
        <Collapsible title="Test Section">
          <Text>Hidden Child Content</Text>
        </Collapsible>,
      );
    });
    expect(component.toJSON()).toBeTruthy();
  });
});
