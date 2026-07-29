import React from 'react';
// @ts-ignore
import renderer, { act } from 'react-test-renderer';
import { SkeletonLoader } from '../SkeletonLoader';

describe('SkeletonLoader Unit Tests', () => {
  test('renders SkeletonLoader with specified dimensions', () => {
    let component: any;
    act(() => {
      component = renderer.create(<SkeletonLoader width={200} height={40} borderRadius={8} />);
    });
    expect(component.toJSON()).toBeTruthy();
    act(() => {
      component.unmount();
    });
  });
});
