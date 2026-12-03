import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { Gesture } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import { asDisplayText } from '../../../lib/display-text';
import { Scrubber } from './scrubber';

describe('audio progress accessibility', () => {
  it('moves a full passage even when an article has fewer than twenty passages', async () => {
    const change = jest.fn<(fraction: number) => void>();
    await render(<Scrubber value={1 / 3} step={1 / 3} label={asDisplayText('Passages')} onChange={change} />);
    const progress = screen.getByRole('adjustable');
    await fireEvent(progress, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    expect(change).toHaveBeenLastCalledWith(2 / 3);
    await fireEvent(progress, 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
    expect(change).toHaveBeenLastCalledWith(0);
  });
});

describe('audio progress drag', () => {
  it('hands over the fraction where the finger was lifted, once', async () => {
    const change = jest.fn<(fraction: number) => void>();
    await render(<Scrubber value={0.2} label={asDisplayText('Progression')} onChange={change} />);
    await fireEvent(screen.getByRole('adjustable'), 'layout', { nativeEvent: { layout: { width: 300 } } });
    await act(() => {
      fireGestureHandler<ReturnType<typeof Gesture.Pan>>(getByGestureTestId('scrubber-drag'), [
        { x: 60 },
        { x: 120 },
        { x: 150 },
      ]);
    });
    expect(change).toHaveBeenCalledTimes(1);
    expect(change).toHaveBeenCalledWith(0.5);
  });
});
