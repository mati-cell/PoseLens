import { describe, expect, it } from 'vitest';
import {
  DEFAULT_HORIZON_STATE,
  HORIZON_LEVEL_THRESHOLD_DEG,
  HorizonLevelPolicy,
} from '@domain/validation/HorizonLevelPolicy';

describe('HorizonLevelPolicy', () => {
  it('detects upright level readings consistently for both Android (+y) and iOS (-y)', () => {
    expect(HORIZON_LEVEL_THRESHOLD_DEG).toBe(1.5);

    const androidLevel = HorizonLevelPolicy.evaluate({ x: 0.01, y: 0.99, z: 0.08 });
    expect(androidLevel.isVisible).toBe(true);
    expect(androidLevel.isLevel).toBe(true);
    expect(Math.abs(androidLevel.angleDeg)).toBeLessThanOrEqual(HORIZON_LEVEL_THRESHOLD_DEG);

    const iosLevel = HorizonLevelPolicy.evaluate({ x: -0.01, y: -0.99, z: -0.08 });
    expect(iosLevel.isVisible).toBe(true);
    expect(iosLevel.isLevel).toBe(true);
    expect(Math.abs(iosLevel.angleDeg)).toBeLessThanOrEqual(HORIZON_LEVEL_THRESHOLD_DEG);
  });

  it('smooths roll tilt with configurable low-pass filter and enforces tilt bounds', () => {
    const prev = HorizonLevelPolicy.evaluate({ x: 0, y: 1, z: 0 });
    // Tilted 30 degrees (sin 30° = 0.5, cos 30° ≈ 0.866)
    const filtered = HorizonLevelPolicy.evaluate({ x: 0.5, y: 0.866, z: 0 }, prev, 0.25);

    expect(filtered.isVisible).toBe(true);
    expect(filtered.isLevel).toBe(false);
    expect(filtered.angleDeg).toBeCloseTo(7.5, 0);

    const extremeTilt = HorizonLevelPolicy.evaluate({ x: 1, y: 0.05, z: 0 }, null, 1);
    expect(extremeTilt.angleDeg).toBe(45);
  });

  it('hides level indicator when phone lies flat on a surface', () => {
    const flatOnTable = HorizonLevelPolicy.evaluate({ x: 0.02, y: 0.03, z: 0.99 });

    expect(flatOnTable.isVisible).toBe(false);
    expect(flatOnTable.isLevel).toBe(false);
    expect(flatOnTable.angleDeg).toBe(0);
  });

  it('returns safe default state for invalid NaN or zero-vector inputs', () => {
    expect(HorizonLevelPolicy.evaluate({ x: Number.NaN, y: 1, z: 0 })).toEqual(
      DEFAULT_HORIZON_STATE,
    );
    expect(HorizonLevelPolicy.evaluate({ x: 0, y: 0, z: 0 })).toEqual(DEFAULT_HORIZON_STATE);
    expect(
      HorizonLevelPolicy.evaluate({ x: Number.POSITIVE_INFINITY, y: 0, z: 1 }),
    ).toEqual(DEFAULT_HORIZON_STATE);
  });

  it('triggers didCrossIntoLevel only once when transitioning from tilted to level while visible', () => {
    const tilted = HorizonLevelPolicy.evaluate({ x: 0.25, y: 0.968, z: 0 }, null, 1);
    const level = HorizonLevelPolicy.evaluate({ x: 0.01, y: 1, z: 0 }, null, 1);
    const stillLevel = HorizonLevelPolicy.evaluate({ x: 0.0, y: 1, z: 0 }, null, 1);

    expect(HorizonLevelPolicy.didCrossIntoLevel(tilted, level)).toBe(true);
    expect(HorizonLevelPolicy.didCrossIntoLevel(level, stillLevel)).toBe(false);
    expect(HorizonLevelPolicy.didCrossIntoLevel(DEFAULT_HORIZON_STATE, level)).toBe(false);
  });
});
