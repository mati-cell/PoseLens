import { describe, expect, it } from 'vitest';
import {
  DEFAULT_OVERLAY_OPACITY,
  MAX_OVERLAY_OPACITY,
  MIN_OVERLAY_OPACITY,
  OVERLAY_OPACITY_PRESETS,
  OverlayDisplayPolicy,
} from '@domain/validation/OverlayDisplayPolicy';

describe('OverlayDisplayPolicy', () => {
  it('exposes standard opacity presets 0.2, 0.45, and 0.7', () => {
    expect(OVERLAY_OPACITY_PRESETS).toEqual([0.2, 0.45, 0.7]);
  });

  it('clamps opacity within valid range and handles non-finite numbers', () => {
    expect(OverlayDisplayPolicy.clampOpacity(0.02)).toBe(MIN_OVERLAY_OPACITY);
    expect(OverlayDisplayPolicy.clampOpacity(1.4)).toBe(MAX_OVERLAY_OPACITY);
    expect(OverlayDisplayPolicy.clampOpacity(0.456)).toBe(0.46);
    expect(OverlayDisplayPolicy.clampOpacity(Number.NaN)).toBe(DEFAULT_OVERLAY_OPACITY);
  });

  it('cycles through opacity presets cleanly', () => {
    expect(OverlayDisplayPolicy.nextOpacityPreset(0.2)).toBe(0.45);
    expect(OverlayDisplayPolicy.nextOpacityPreset(0.45)).toBe(0.7);
    expect(OverlayDisplayPolicy.nextOpacityPreset(0.7)).toBe(0.2);
  });

  it('toggles horizontal mirror state', () => {
    expect(OverlayDisplayPolicy.toggleMirror(false)).toBe(true);
    expect(OverlayDisplayPolicy.toggleMirror(true)).toBe(false);
  });
});
