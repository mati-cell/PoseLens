import { describe, expect, it } from 'vitest';
import { CAMERA_ZOOM_PRESETS, CameraZoomPolicy } from '@domain/validation/CameraZoomPolicy';

describe('CameraZoomPolicy', () => {
  it('exposes iOS-style 1x, 1.5x, and 2x zoom presets mapped within 0..1 bounds', () => {
    expect(CAMERA_ZOOM_PRESETS.map((preset) => preset.label)).toEqual(['1×', '1.5×', '2×']);
    for (const preset of CAMERA_ZOOM_PRESETS) {
      expect(preset.zoomValue).toBeGreaterThanOrEqual(0);
      expect(preset.zoomValue).toBeLessThanOrEqual(1);
    }
  });

  it('clamps invalid or out-of-range zoom values safely', () => {
    expect(CameraZoomPolicy.clampZoomValue(-0.5)).toBe(0);
    expect(CameraZoomPolicy.clampZoomValue(1.5)).toBe(1);
    expect(CameraZoomPolicy.clampZoomValue(Number.NaN)).toBe(0);
    expect(CameraZoomPolicy.clampZoomValue(0.2)).toBe(0.2);
  });
});
