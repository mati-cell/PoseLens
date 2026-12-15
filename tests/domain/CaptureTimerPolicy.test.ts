import { describe, expect, it } from 'vitest';
import {
  CaptureTimerPolicy,
  TIMER_SECONDS_OPTIONS,
} from '@domain/validation/CaptureTimerPolicy';

describe('CaptureTimerPolicy', () => {
  it('exposes canonical timer options 0, 3, 5, and 10 seconds', () => {
    expect(TIMER_SECONDS_OPTIONS).toEqual([0, 3, 5, 10]);
  });

  it('normalizes valid options unchanged and falls back to 0 on invalid values', () => {
    expect(CaptureTimerPolicy.normalize(3)).toBe(3);
    expect(CaptureTimerPolicy.normalize(5)).toBe(5);
    expect(CaptureTimerPolicy.normalize(10)).toBe(10);
    expect(CaptureTimerPolicy.normalize(-4)).toBe(0);
    expect(CaptureTimerPolicy.normalize(7)).toBe(0);
    expect(CaptureTimerPolicy.normalize(Number.NaN)).toBe(0);
  });

  it('cycles through timer options cleanly', () => {
    expect(CaptureTimerPolicy.nextOption(0)).toBe(3);
    expect(CaptureTimerPolicy.nextOption(3)).toBe(5);
    expect(CaptureTimerPolicy.nextOption(5)).toBe(10);
    expect(CaptureTimerPolicy.nextOption(10)).toBe(0);
  });
});
