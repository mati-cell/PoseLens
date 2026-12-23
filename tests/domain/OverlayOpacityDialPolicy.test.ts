import { describe, expect, it } from 'vitest';
import {
  DIAL_MAX_OPACITY,
  DIAL_MIN_OPACITY,
  DIAL_OPACITY_STEP,
  OverlayOpacityDialPolicy,
} from '@domain/validation/OverlayOpacityDialPolicy';

describe('OverlayOpacityDialPolicy', () => {
  it('defines safe bounds [0.15, 0.85] at 5% discrete steps', () => {
    expect(DIAL_MIN_OPACITY).toBe(0.15);
    expect(DIAL_MAX_OPACITY).toBe(0.85);
    expect(DIAL_OPACITY_STEP).toBe(0.05);

    const ticks = OverlayOpacityDialPolicy.getTickValues();
    expect(ticks).toHaveLength(15);
    expect(ticks[0]).toBe(0.15);
    expect(ticks[1]).toBe(0.2);
    expect(ticks[6]).toBe(0.45);
    expect(ticks[11]).toBe(0.7);
    expect(ticks[14]).toBe(0.85);
  });

  it('snaps and clamps opacity values while preserving saved presets', () => {
    expect(OverlayOpacityDialPolicy.snapOpacity(0.02)).toBe(0.15);
    expect(OverlayOpacityDialPolicy.snapOpacity(0.95)).toBe(0.85);
    expect(OverlayOpacityDialPolicy.snapOpacity(0.2)).toBe(0.2);
    expect(OverlayOpacityDialPolicy.snapOpacity(0.45)).toBe(0.45);
    expect(OverlayOpacityDialPolicy.snapOpacity(0.7)).toBe(0.7);
    expect(OverlayOpacityDialPolicy.snapOpacity(0.43)).toBe(0.45);
    expect(OverlayOpacityDialPolicy.snapOpacity(0.42)).toBe(0.4);
    expect(OverlayOpacityDialPolicy.snapOpacity(Number.NaN)).toBe(0.45);
  });

  it('maps horizontal track positions onto bounded opacity values safely', () => {
    const trackWidth = 140;

    expect(OverlayOpacityDialPolicy.positionToOpacity(0, trackWidth)).toBe(0.15);
    expect(OverlayOpacityDialPolicy.positionToOpacity(-30, trackWidth)).toBe(0.15);
    expect(OverlayOpacityDialPolicy.positionToOpacity(trackWidth / 2, trackWidth)).toBe(0.5);
    expect(OverlayOpacityDialPolicy.positionToOpacity(trackWidth, trackWidth)).toBe(0.85);
    expect(OverlayOpacityDialPolicy.positionToOpacity(trackWidth + 50, trackWidth)).toBe(0.85);
    expect(OverlayOpacityDialPolicy.positionToOpacity(Number.NaN, trackWidth)).toBe(0.45);
    expect(OverlayOpacityDialPolicy.positionToOpacity(50, 0)).toBe(0.45);
  });

  it('applies horizontal drag deltas relative to start opacity with bounds', () => {
    const trackWidth = 140;

    // 70px is half of track -> +0.35 opacity delta
    expect(OverlayOpacityDialPolicy.applyDragDelta(0.2, 70, trackWidth)).toBe(0.55);
    expect(OverlayOpacityDialPolicy.applyDragDelta(0.2, -90, trackWidth)).toBe(0.15);
    expect(OverlayOpacityDialPolicy.applyDragDelta(0.7, 90, trackWidth)).toBe(0.85);
    expect(OverlayOpacityDialPolicy.applyDragDelta(0.45, Number.NaN, trackWidth)).toBe(0.45);
  });

  it('converts snapped opacity values to normalized 0..1 track ratios', () => {
    expect(OverlayOpacityDialPolicy.opacityToNormalizedRatio(0.15)).toBe(0);
    expect(OverlayOpacityDialPolicy.opacityToNormalizedRatio(0.5)).toBe(0.5);
    expect(OverlayOpacityDialPolicy.opacityToNormalizedRatio(0.85)).toBe(1);
    expect(OverlayOpacityDialPolicy.opacityToNormalizedRatio(0.01)).toBe(0);
    expect(OverlayOpacityDialPolicy.opacityToNormalizedRatio(1.2)).toBe(1);
  });

  it('triggers haptics only when crossing discrete 5% ticks and marks 20/45/70 as major', () => {
    expect(OverlayOpacityDialPolicy.shouldTriggerOpacityHaptic(0.44, 0.46)).toBe(false);
    expect(OverlayOpacityDialPolicy.shouldTriggerOpacityHaptic(0.45, 0.45)).toBe(false);
    expect(OverlayOpacityDialPolicy.shouldTriggerOpacityHaptic(0.45, 0.5)).toBe(true);
    expect(OverlayOpacityDialPolicy.shouldTriggerOpacityHaptic(0.2, 0.15)).toBe(true);
    expect(OverlayOpacityDialPolicy.shouldTriggerOpacityHaptic(Number.NaN, 0.5)).toBe(false);

    expect(OverlayOpacityDialPolicy.isMajorMark(0.2)).toBe(true);
    expect(OverlayOpacityDialPolicy.isMajorMark(0.45)).toBe(true);
    expect(OverlayOpacityDialPolicy.isMajorMark(0.7)).toBe(true);
    expect(OverlayOpacityDialPolicy.isMajorMark(0.5)).toBe(false);
  });
});
