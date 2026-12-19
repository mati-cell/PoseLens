import { describe, expect, it } from 'vitest';
import {
  DEFAULT_OVERLAY_TRANSFORM,
  MAX_OVERLAY_SCALE,
  MIN_OVERLAY_SCALE,
  OverlayTransformPolicy,
  resetOverlayTransform,
} from '@domain/validation/OverlayTransformPolicy';

const SAMPLE_VIEWPORT = { width: 400, height: 700 } as const;

describe('OverlayTransformPolicy', () => {
  it('defines default transform at origin with scale 1 and returns it from resetOverlayTransform', () => {
    expect(DEFAULT_OVERLAY_TRANSFORM).toEqual({
      translateX: 0,
      translateY: 0,
      scale: 1,
    });
    expect(resetOverlayTransform()).toEqual({
      translateX: 0,
      translateY: 0,
      scale: 1,
    });
    expect(OverlayTransformPolicy.isTransformed(DEFAULT_OVERLAY_TRANSFORM)).toBe(false);
  });

  it('clamps scale within 0.6..1.8 and bounds translation proportionally to viewport dimensions', () => {
    expect(MIN_OVERLAY_SCALE).toBe(0.6);
    expect(MAX_OVERLAY_SCALE).toBe(1.8);

    const clamped = OverlayTransformPolicy.clampTransform(
      { translateX: 900, translateY: -900, scale: 3.5 },
      SAMPLE_VIEWPORT,
    );

    expect(clamped.scale).toBe(1.8);
    expect(clamped.translateX).toBe(168);
    expect(clamped.translateY).toBe(-294);
    expect(OverlayTransformPolicy.isTransformed(clamped)).toBe(true);

    const tooSmall = OverlayTransformPolicy.clampTransform(
      { translateX: Number.NaN, translateY: Number.POSITIVE_INFINITY, scale: 0.1 },
      SAMPLE_VIEWPORT,
    );
    expect(tooSmall).toEqual({ translateX: 0, translateY: 0, scale: 0.6 });
  });

  it('applies pan deltas and pinch scale safely without losing figure off-screen', () => {
    const panned = OverlayTransformPolicy.applyPanDelta(
      DEFAULT_OVERLAY_TRANSFORM,
      48,
      -30,
      SAMPLE_VIEWPORT,
    );
    expect(panned).toEqual({ translateX: 48, translateY: -30, scale: 1 });
    expect(OverlayTransformPolicy.isTransformed(panned)).toBe(true);

    const pinched = OverlayTransformPolicy.applyPinchScale(panned, 1.35, SAMPLE_VIEWPORT);
    expect(pinched).toEqual({ translateX: 48, translateY: -30, scale: 1.35 });

    const invalidViewport = OverlayTransformPolicy.clampTransform(panned, { width: 0, height: -10 });
    expect(invalidViewport).toEqual({ translateX: 0, translateY: 0, scale: 1 });
  });

  it('ignores sub-pixel touch jitter in isTransformed and flags real edits', () => {
    expect(
      OverlayTransformPolicy.isTransformed({ translateX: 0.4, translateY: -0.5, scale: 1.004 }),
    ).toBe(false);
    expect(
      OverlayTransformPolicy.isTransformed({ translateX: 0, translateY: 0, scale: 1.05 }),
    ).toBe(true);
    expect(
      OverlayTransformPolicy.isTransformed({ translateX: -5, translateY: 0, scale: 1 }),
    ).toBe(true);
  });
});
