export interface AccelerometerSample {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface HorizonLevelState {
  readonly angleDeg: number;
  readonly isLevel: boolean;
  readonly isVisible: boolean;
}

export const HORIZON_LEVEL_THRESHOLD_DEG = 1.5;
export const MAX_HORIZON_TILT_DEG = 45;
export const DEFAULT_HORIZON_SMOOTHING_ALPHA = 0.25;
export const MIN_UPRIGHT_XY_RATIO = 0.45;
const MIN_VECTOR_MAGNITUDE = 0.2;
const RADIANS_TO_DEGREES = 180 / Math.PI;

export const DEFAULT_HORIZON_STATE: HorizonLevelState = Object.freeze({
  angleDeg: 0,
  isLevel: false,
  isVisible: false,
});

function roundDeg(value: number): number {
  const rounded = Math.round(value * 10) / 10;
  return rounded === 0 ? 0 : rounded;
}

function clampAlpha(alpha: number): number {
  if (!Number.isFinite(alpha) || alpha <= 0) {
    return DEFAULT_HORIZON_SMOOTHING_ALPHA;
  }
  return Math.min(1, alpha);
}

function isValidSample(sample: AccelerometerSample): boolean {
  return (
    Number.isFinite(sample.x) &&
    Number.isFinite(sample.y) &&
    Number.isFinite(sample.z)
  );
}

/**
 * Pure domain rules for smoothing lateral device roll and classifying horizon alignment.
 */
export const HorizonLevelPolicy = {
  evaluate(
    sample: AccelerometerSample,
    previousState: HorizonLevelState | null = null,
    smoothingAlpha: number = DEFAULT_HORIZON_SMOOTHING_ALPHA,
  ): HorizonLevelState {
    if (!isValidSample(sample)) {
      return DEFAULT_HORIZON_STATE;
    }

    const totalMag = Math.hypot(sample.x, sample.y, sample.z);
    if (totalMag < MIN_VECTOR_MAGNITUDE) {
      return DEFAULT_HORIZON_STATE;
    }

    const xyMag = Math.hypot(sample.x, sample.y);
    if (xyMag / totalMag < MIN_UPRIGHT_XY_RATIO) {
      return DEFAULT_HORIZON_STATE;
    }

    // Android reports +y when upright and iOS CoreMotion reports -y; orient the vector consistently.
    const orientedX = sample.y >= 0 ? sample.x : -sample.x;
    const orientedY = Math.abs(sample.y);
    const rawAngleDeg = Math.atan2(orientedX, orientedY) * RADIANS_TO_DEGREES;
    const clampedTargetDeg = Math.max(
      -MAX_HORIZON_TILT_DEG,
      Math.min(MAX_HORIZON_TILT_DEG, rawAngleDeg),
    );

    const alpha = clampAlpha(smoothingAlpha);
    const canFilterFromPrev = Boolean(
      previousState && previousState.isVisible && Number.isFinite(previousState.angleDeg),
    );
    const filteredDeg = canFilterFromPrev
      ? previousState!.angleDeg * (1 - alpha) + clampedTargetDeg * alpha
      : clampedTargetDeg;

    const angleDeg = roundDeg(filteredDeg);

    return Object.freeze({
      angleDeg,
      isLevel: Math.abs(angleDeg) <= HORIZON_LEVEL_THRESHOLD_DEG,
      isVisible: true,
    });
  },

  didCrossIntoLevel(
    previous: HorizonLevelState | null | undefined,
    next: HorizonLevelState,
  ): boolean {
    if (!previous || !previous.isVisible || !next.isVisible) {
      return false;
    }
    return !previous.isLevel && next.isLevel;
  },
};
