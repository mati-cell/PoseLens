import {
  DEFAULT_OVERLAY_OPACITY,
  OVERLAY_OPACITY_PRESETS,
} from '@domain/validation/OverlayDisplayPolicy';

export const DIAL_MIN_OPACITY = 0.15;
export const DIAL_MAX_OPACITY = 0.85;
export const DIAL_OPACITY_STEP = 0.05;

const OPACITY_RANGE = DIAL_MAX_OPACITY - DIAL_MIN_OPACITY;
const STEP_COUNT = Math.round(OPACITY_RANGE / DIAL_OPACITY_STEP);
const TICK_VALUES: readonly number[] = Object.freeze(
  Array.from({ length: STEP_COUNT + 1 }, (_, index) =>
    Math.round((DIAL_MIN_OPACITY + index * DIAL_OPACITY_STEP) * 100) / 100,
  ),
);

function clampRatio(ratio: number): number {
  if (!Number.isFinite(ratio)) {
    return (DEFAULT_OVERLAY_OPACITY - DIAL_MIN_OPACITY) / OPACITY_RANGE;
  }
  return Math.min(1, Math.max(0, ratio));
}

function roundTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Pure domain rules for the continuous tactile overlay opacity dial,
 * preserving backwards compatibility with saved studio opacity presets.
 */
export const OverlayOpacityDialPolicy = {
  getTickValues(): readonly number[] {
    return TICK_VALUES;
  },

  snapOpacity(value: number): number {
    if (!Number.isFinite(value)) {
      return DEFAULT_OVERLAY_OPACITY;
    }

    const clamped = Math.min(DIAL_MAX_OPACITY, Math.max(DIAL_MIN_OPACITY, value));
    const stepped = Math.round(clamped / DIAL_OPACITY_STEP) * DIAL_OPACITY_STEP;
    const bounded = Math.min(DIAL_MAX_OPACITY, Math.max(DIAL_MIN_OPACITY, stepped));
    return roundTwoDecimals(bounded);
  },

  positionToOpacity(positionX: number, trackWidth: number): number {
    if (!Number.isFinite(positionX) || !Number.isFinite(trackWidth) || trackWidth <= 0) {
      return DEFAULT_OVERLAY_OPACITY;
    }

    const ratio = clampRatio(positionX / trackWidth);
    return OverlayOpacityDialPolicy.snapOpacity(DIAL_MIN_OPACITY + ratio * OPACITY_RANGE);
  },

  applyDragDelta(startOpacity: number, deltaX: number, trackWidth: number): number {
    const safeStart = OverlayOpacityDialPolicy.snapOpacity(startOpacity);
    if (!Number.isFinite(deltaX) || !Number.isFinite(trackWidth) || trackWidth <= 0) {
      return safeStart;
    }

    const startRatio = OverlayOpacityDialPolicy.opacityToNormalizedRatio(safeStart);
    const nextRatio = clampRatio(startRatio + deltaX / trackWidth);
    return OverlayOpacityDialPolicy.snapOpacity(DIAL_MIN_OPACITY + nextRatio * OPACITY_RANGE);
  },

  opacityToNormalizedRatio(opacity: number): number {
    const snapped = OverlayOpacityDialPolicy.snapOpacity(opacity);
    return Math.round(((snapped - DIAL_MIN_OPACITY) / OPACITY_RANGE) * 10000) / 10000;
  },

  shouldTriggerOpacityHaptic(prevOpacity: number, nextOpacity: number): boolean {
    if (!Number.isFinite(prevOpacity) || !Number.isFinite(nextOpacity)) {
      return false;
    }
    const prevPct = Math.round(OverlayOpacityDialPolicy.snapOpacity(prevOpacity) * 100);
    const nextPct = Math.round(OverlayOpacityDialPolicy.snapOpacity(nextOpacity) * 100);
    return prevPct !== nextPct;
  },

  isMajorMark(opacity: number): boolean {
    const snappedPct = Math.round(OverlayOpacityDialPolicy.snapOpacity(opacity) * 100);
    return OVERLAY_OPACITY_PRESETS.some((preset) => Math.round(preset * 100) === snappedPct);
  },
} as const;
