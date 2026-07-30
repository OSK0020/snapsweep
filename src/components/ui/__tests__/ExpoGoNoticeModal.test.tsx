import React from 'react';
// @ts-ignore
import renderer, { act } from 'react-test-renderer';
import { ExpoGoNoticeModal } from '../ExpoGoNoticeModal';

describe('ExpoGoNoticeModal Unit Tests', () => {
  test('renders ExpoGoNoticeModal when visible is true', () => {
    let component: any;
    act(() => {
      component = renderer.create(<ExpoGoNoticeModal visible={true} onDismiss={() => {}} />);
    });
    expect(component.toJSON()).toBeTruthy();
    act(() => {
      component.unmount();
    });
  });
});
