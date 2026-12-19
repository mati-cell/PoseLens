export interface OverlayTransform {
  readonly translateX: number;
  readonly translateY: number;
  readonly scale: number;
}

export interface ViewportDimensions {
  readonly width: number;
  readonly height: number;
}

export const MIN_OVERLAY_SCALE = 0.6;
export const MAX_OVERLAY_SCALE = 1.8;
export const MAX_OVERLAY_TRANSLATE_FRACTION = 0.42;

const TRANSLATE_JITTER_THRESHOLD_PX = 1;
const SCALE_JITTER_THRESHOLD = 0.01;

export const DEFAULT_OVERLAY_TRANSFORM: OverlayTransform = Object.freeze({
  translateX: 0,
  translateY: 0,
  scale: 1,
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

function resolveAxisLimit(dimension: number): number {
  if (!Number.isFinite(dimension) || dimension <= 0) {
    return 0;
  }
  return roundPx(dimension * MAX_OVERLAY_TRANSLATE_FRACTION);
}

export function resetOverlayTransform(): OverlayTransform {
  return DEFAULT_OVERLAY_TRANSFORM;
}

/**
 * Pure domain rules for dragging, pinching, bounding, and resetting the pose guide overlay.
 */
export const OverlayTransformPolicy = {
  clampScale(scale: number): number {
    const clamped = clampFinite(scale, 1, MIN_OVERLAY_SCALE, MAX_OVERLAY_SCALE);
    return Math.round(clamped * 1000) / 1000;
  },

  clampTransform(
    transform: OverlayTransform,
    viewport: ViewportDimensions,
  ): OverlayTransform {
    const limitX = resolveAxisLimit(viewport.width);
    const limitY = resolveAxisLimit(viewport.height);

    const translateX = roundPx(clampFinite(transform.translateX, 0, -limitX, limitX));
    const translateY = roundPx(clampFinite(transform.translateY, 0, -limitY, limitY));
    const scale = OverlayTransformPolicy.clampScale(transform.scale);

    return Object.freeze({
      translateX,
      translateY,
      scale,
    });
  },

  applyPanDelta(
    current: OverlayTransform,
    deltaX: number,
    deltaY: number,
    viewport: ViewportDimensions,
  ): OverlayTransform {
    const dx = Number.isFinite(deltaX) ? deltaX : 0;
    const dy = Number.isFinite(deltaY) ? deltaY : 0;

    return OverlayTransformPolicy.clampTransform(
      {
        translateX: current.translateX + dx,
        translateY: current.translateY + dy,
        scale: current.scale,
      },
      viewport,
    );
  },

  applyPinchScale(
    startTransform: OverlayTransform,
    scaleRatio: number,
    viewport: ViewportDimensions,
  ): OverlayTransform {
    const ratio = Number.isFinite(scaleRatio) && scaleRatio > 0 ? scaleRatio : 1;

    return OverlayTransformPolicy.clampTransform(
      {
        translateX: startTransform.translateX,
        translateY: startTransform.translateY,
        scale: startTransform.scale * ratio,
      },
      viewport,
    );
  },

  isTransformed(transform: OverlayTransform): boolean {
    return (
      Math.abs(transform.translateX) > TRANSLATE_JITTER_THRESHOLD_PX ||
      Math.abs(transform.translateY) > TRANSLATE_JITTER_THRESHOLD_PX ||
      Math.abs(transform.scale - DEFAULT_OVERLAY_TRANSFORM.scale) > SCALE_JITTER_THRESHOLD
    );
  },
};
