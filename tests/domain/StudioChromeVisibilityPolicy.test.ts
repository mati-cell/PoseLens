import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CONTROLS_VISIBLE,
  StudioChromeVisibilityPolicy,
} from '@domain/validation/StudioChromeVisibilityPolicy';

describe('StudioChromeVisibilityPolicy', () => {
  it('defaults to visible controls and toggles cleanly between true and false', () => {
    expect(DEFAULT_CONTROLS_VISIBLE).toBe(true);
    expect(StudioChromeVisibilityPolicy.toggleControlsVisibility(true)).toBe(false);
    expect(StudioChromeVisibilityPolicy.toggleControlsVisibility(false)).toBe(true);
  });

  it('forces controls visible when opening pose picker, running countdown, or capturing', () => {
    expect(
      StudioChromeVisibilityPolicy.ensureVisibleOnAction(false, {
        posePickerOpen: true,
      }),
    ).toBe(true);

    expect(
      StudioChromeVisibilityPolicy.ensureVisibleOnAction(false, {
        countdownActive: true,
      }),
    ).toBe(true);

    expect(
      StudioChromeVisibilityPolicy.ensureVisibleOnAction(false, {
        isCapturing: true,
      }),
    ).toBe(true);

    expect(
      StudioChromeVisibilityPolicy.ensureVisibleOnAction(false, {
        posePickerOpen: false,
        countdownActive: false,
        isCapturing: false,
      }),
    ).toBe(false);
  });

  it('computes effective chrome visibility ensuring critical states stay accessible', () => {
    expect(
      StudioChromeVisibilityPolicy.shouldForceControlsVisible({
        posePickerOpen: false,
        countdownActive: false,
        isCapturing: false,
      }),
    ).toBe(false);

    expect(
      StudioChromeVisibilityPolicy.shouldForceControlsVisible({
        posePickerOpen: true,
        countdownActive: false,
        isCapturing: false,
      }),
    ).toBe(true);

    expect(
      StudioChromeVisibilityPolicy.resolveEffectiveVisibility(false, {
        posePickerOpen: false,
        countdownActive: true,
        isCapturing: false,
      }),
    ).toBe(true);

    expect(
      StudioChromeVisibilityPolicy.resolveEffectiveVisibility(false, {
        posePickerOpen: false,
        countdownActive: false,
        isCapturing: false,
      }),
    ).toBe(false);
  });
});
