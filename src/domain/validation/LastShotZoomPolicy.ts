import type { ViewportDimensions } from '@domain/validation/OverlayTransformPolicy';

export interface PreviewZoomTransform {
  readonly scale: number;
  readonly translateX: number;
  readonly translateY: number;
}

export const MIN_PREVIEW_ZOOM_SCALE = 1;
export const MAX_PREVIEW_ZOOM_SCALE = 4;
export const DOUBLE_TAP_ZOOM_SCALE = 2.5;
export const DOUBLE_TAP_RESET_THRESHOLD_SCALE = 1.05;

export const DEFAULT_PREVIEW_ZOOM_TRANSFORM: PreviewZoomTransform = Object.freeze({
  scale: MIN_PREVIEW_ZOOM_SCALE,
  translateX: 0,
  translateY: 0,
});

function roundPx(value: number): number {
  const rounded = Math.round(value * 100) / 100;
  return rounded === 0 ? 0 : rounded;
}

function clampFinite(value: number, fallback: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, value));
}

function resolvePanLimit(dimension: number, scale: number): number {
  if (!Number.isFinite(dimension) || dimension <= 0 || scale <= MIN_PREVIEW_ZOOM_SCALE) {
    return 0;
  }
  return roundPx(((scale - MIN_PREVIEW_ZOOM_SCALE) * dimension) / 2);
}

export function resetPreviewZoom(): PreviewZoomTransform {
  return DEFAULT_PREVIEW_ZOOM_TRANSFORM;
}

/**
 * Pure domain rules for pinch-to-zoom, edge-bounded panning, and double-tap zoom toggling
 * in the shot review preview.
 */
export const LastShotZoomPolicy = {
  clampScale(scale: number): number {
    const clamped = clampFinite(
      scale,
      MIN_PREVIEW_ZOOM_SCALE,
      MIN_PREVIEW_ZOOM_SCALE,
      MAX_PREVIEW_ZOOM_SCALE,
    );
    return Math.round(clamped * 1000) / 1000;
  },

  clampTransform(
    transform: PreviewZoomTransform,
    viewport: ViewportDimensions,
  ): PreviewZoomTransform {
    const scale = LastShotZoomPolicy.clampScale(transform.scale);
    const limitX = resolvePanLimit(viewport.width, scale);
    const limitY = resolvePanLimit(viewport.height, scale);

    const translateX = roundPx(clampFinite(transform.translateX, 0, -limitX, limitX));
    const translateY = roundPx(clampFinite(transform.translateY, 0, -limitY, limitY));

    return Object.freeze({
      scale,
      translateX,
      translateY,
    });
  },

  applyPanDelta(
    current: PreviewZoomTransform,
    deltaX: number,
    deltaY: number,
    viewport: ViewportDimensions,
  ): PreviewZoomTransform {
    const dx = Number.isFinite(deltaX) ? deltaX : 0;
    const dy = Number.isFinite(deltaY) ? deltaY : 0;

    return LastShotZoomPolicy.clampTransform(
      {
        scale: current.scale,
        translateX: current.translateX + dx,
        translateY: current.translateY + dy,
      },
      viewport,
    );
  },

  applyPinchScale(
    startTransform: PreviewZoomTransform,
    scaleRatio: number,
    viewport: ViewportDimensions,
  ): PreviewZoomTransform {
    const ratio = Number.isFinite(scaleRatio) && scaleRatio > 0 ? scaleRatio : 1;

    return LastShotZoomPolicy.clampTransform(
      {
        scale: startTransform.scale * ratio,
        translateX: startTransform.translateX,
        translateY: startTransform.translateY,
      },
      viewport,
    );
  },

  isZoomed(transform: PreviewZoomTransform): boolean {
    return LastShotZoomPolicy.clampScale(transform.scale) > DOUBLE_TAP_RESET_THRESHOLD_SCALE;
  },

  toggleDoubleTap(
    current: PreviewZoomTransform,
    viewport: ViewportDimensions,
  ): PreviewZoomTransform {
    if (LastShotZoomPolicy.isZoomed(current)) {
      return DEFAULT_PREVIEW_ZOOM_TRANSFORM;
    }

    return LastShotZoomPolicy.clampTransform(
      {
        scale: DOUBLE_TAP_ZOOM_SCALE,
        translateX: 0,
        translateY: 0,
      },
      viewport,
    );
  },
} as const;
