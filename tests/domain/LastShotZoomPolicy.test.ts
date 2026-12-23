import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PREVIEW_ZOOM_TRANSFORM,
  DOUBLE_TAP_ZOOM_SCALE,
  LastShotZoomPolicy,
  MAX_PREVIEW_ZOOM_SCALE,
  MIN_PREVIEW_ZOOM_SCALE,
  resetPreviewZoom,
} from '@domain/validation/LastShotZoomPolicy';

const VIEWPORT = { width: 360, height: 600 };

describe('LastShotZoomPolicy', () => {
  it('starts unzoomed and resets cleanly to default transform', () => {
    expect(DEFAULT_PREVIEW_ZOOM_TRANSFORM).toEqual({
      scale: 1,
      translateX: 0,
      translateY: 0,
    });
    expect(resetPreviewZoom()).toEqual(DEFAULT_PREVIEW_ZOOM_TRANSFORM);
    expect(LastShotZoomPolicy.isZoomed(DEFAULT_PREVIEW_ZOOM_TRANSFORM)).toBe(false);
  });

  it('clamps scale within [1, 4] and falls back safely on invalid numbers', () => {
    expect(MIN_PREVIEW_ZOOM_SCALE).toBe(1);
    expect(MAX_PREVIEW_ZOOM_SCALE).toBe(4);
    expect(LastShotZoomPolicy.clampScale(0.4)).toBe(1);
    expect(LastShotZoomPolicy.clampScale(2.3456)).toBe(2.346);
    expect(LastShotZoomPolicy.clampScale(7)).toBe(4);
    expect(LastShotZoomPolicy.clampScale(Number.NaN)).toBe(1);
  });

  it('prevents panning past viewport edges based on active scale', () => {
    // At scale 1x, pan bounds are strictly 0 (photo stays centered)
    const unzoomedPan = LastShotZoomPolicy.applyPanDelta(
      DEFAULT_PREVIEW_ZOOM_TRANSFORM,
      120,
      -80,
      VIEWPORT,
    );
    expect(unzoomedPan).toEqual({ scale: 1, translateX: 0, translateY: 0 });

    // At scale 2x on 360x600, max pan X = (2 - 1) * 360 / 2 = 180, max pan Y = 300
    const zoomed = { scale: 2, translateX: 0, translateY: 0 };
    const clampedPan = LastShotZoomPolicy.applyPanDelta(zoomed, 500, -900, VIEWPORT);
    expect(clampedPan).toEqual({ scale: 2, translateX: 180, translateY: -300 });
  });

  it('shrinks pan bounds smoothly when pinching back down toward 1x', () => {
    const cornerZoomed = { scale: 3, translateX: 350, translateY: -500 };

    // Pinch ratio 0.5 -> 1.5x (maxX = 0.5*360/2 = 90, maxY = 0.5*600/2 = 150)
    const scaledDown = LastShotZoomPolicy.applyPinchScale(cornerZoomed, 0.5, VIEWPORT);
    expect(scaledDown).toEqual({ scale: 1.5, translateX: 90, translateY: -150 });

    // Pinch ratio to 1x -> pan snaps cleanly to 0, 0
    const backToBase = LastShotZoomPolicy.applyPinchScale(scaledDown, 0.5, VIEWPORT);
    expect(backToBase).toEqual({ scale: 1, translateX: 0, translateY: 0 });
  });

  it('toggles centered 2.5x zoom when at <= 1.05x and resets to 1x when zoomed', () => {
    const zoomedIn = LastShotZoomPolicy.toggleDoubleTap(DEFAULT_PREVIEW_ZOOM_TRANSFORM, VIEWPORT);
    expect(zoomedIn).toEqual({
      scale: DOUBLE_TAP_ZOOM_SCALE,
      translateX: 0,
      translateY: 0,
    });
    expect(DOUBLE_TAP_ZOOM_SCALE).toBe(2.5);
    expect(LastShotZoomPolicy.isZoomed(zoomedIn)).toBe(true);

    // Slight accidental scale 1.04 still toggles up to centered 2.5x
    const slightScale = { scale: 1.04, translateX: 5, translateY: -3 };
    expect(LastShotZoomPolicy.toggleDoubleTap(slightScale, VIEWPORT)).toEqual({
      scale: 2.5,
      translateX: 0,
      translateY: 0,
    });

    // Already zoomed & panned toggles cleanly back to 1x centered
    const zoomedAndPanned = { scale: 2.5, translateX: 140, translateY: -90 };
    expect(LastShotZoomPolicy.toggleDoubleTap(zoomedAndPanned, VIEWPORT)).toEqual({
      scale: 1,
      translateX: 0,
      translateY: 0,
    });
  });

  it('handles zero or non-finite viewport dimensions safely without NaN', () => {
    const zeroViewport = { width: 0, height: Number.NaN };
    const clamped = LastShotZoomPolicy.applyPanDelta(
      { scale: 2, translateX: 50, translateY: 50 },
      100,
      100,
      zeroViewport,
    );
    expect(clamped).toEqual({ scale: 2, translateX: 0, translateY: 0 });
  });
});
