import { describe, expect, it } from 'vitest';
import {
  DEFAULT_INTERVALOMETER_CONFIG,
  INTERVAL_GAP_SECONDS_OPTIONS,
  INTERVAL_SHOT_COUNT_OPTIONS,
  IntervalometerPolicy,
} from '@domain/validation/IntervalometerPolicy';

describe('IntervalometerPolicy', () => {
  it('exposes valid shot count and interval options with safe defaults', () => {
    expect(INTERVAL_SHOT_COUNT_OPTIONS).toEqual([1, 3, 5, 8]);
    expect(INTERVAL_GAP_SECONDS_OPTIONS).toEqual([2, 3, 5, 10]);
    expect(DEFAULT_INTERVALOMETER_CONFIG).toEqual({
      leadInSeconds: 0,
      shotCount: 1,
      intervalSeconds: 3,
    });
  });

  it('sanitizes invalid or malformed intervalometer settings cleanly', () => {
    expect(IntervalometerPolicy.sanitizeShotCount(5)).toBe(5);
    expect(IntervalometerPolicy.sanitizeShotCount(99)).toBe(1);
    expect(IntervalometerPolicy.sanitizeShotCount('3')).toBe(1);
    expect(IntervalometerPolicy.sanitizeShotCount(null)).toBe(1);

    expect(IntervalometerPolicy.sanitizeIntervalSeconds(10)).toBe(10);
    expect(IntervalometerPolicy.sanitizeIntervalSeconds(4)).toBe(3);
    expect(IntervalometerPolicy.sanitizeIntervalSeconds(Number.NaN)).toBe(3);

    expect(
      IntervalometerPolicy.sanitizeConfig({
        leadInSeconds: 5,
        shotCount: 3,
        intervalSeconds: 5,
      }),
    ).toEqual({
      leadInSeconds: 5,
      shotCount: 3,
      intervalSeconds: 5,
    });

    expect(IntervalometerPolicy.sanitizeConfig(undefined)).toEqual(
      DEFAULT_INTERVALOMETER_CONFIG,
    );
  });

  it('computes wait seconds accurately for initial shot vs subsequent interval shots', () => {
    const config = {
      leadInSeconds: 5,
      shotCount: 3,
      intervalSeconds: 2,
    } as const;

    expect(IntervalometerPolicy.getWaitSecondsForShot(config, 1)).toBe(5);
    expect(IntervalometerPolicy.getWaitSecondsForShot(config, 2)).toBe(2);
    expect(IntervalometerPolicy.getWaitSecondsForShot(config, 3)).toBe(2);

    const immediateStartConfig = {
      leadInSeconds: 0,
      shotCount: 3,
      intervalSeconds: 3,
    } as const;
    expect(IntervalometerPolicy.getWaitSecondsForShot(immediateStartConfig, 1)).toBe(0);
    expect(IntervalometerPolicy.getWaitSecondsForShot(immediateStartConfig, 2)).toBe(3);
  });

  it('formats top capsule badge, setup summary, and countdown status labels clearly', () => {
    expect(
      IntervalometerPolicy.formatTopBadgeLabel(DEFAULT_INTERVALOMETER_CONFIG),
    ).toBeNull();
    expect(
      IntervalometerPolicy.formatTopBadgeLabel({
        leadInSeconds: 5,
        shotCount: 1,
        intervalSeconds: 3,
      }),
    ).toBe('5s');
    expect(
      IntervalometerPolicy.formatTopBadgeLabel({
        leadInSeconds: 0,
        shotCount: 3,
        intervalSeconds: 3,
      }),
    ).toBe('3×3s');

    expect(
      IntervalometerPolicy.formatConfigSummary({
        leadInSeconds: 3,
        shotCount: 3,
        intervalSeconds: 5,
      }),
    ).toBe('3 fotos cada 5s · Espera inicial 3s');

    expect(IntervalometerPolicy.formatCountdownSubtitle(2, 3, 'BETWEEN_SHOTS')).toBe(
      'Foto 2 de 3 · Toca para cancelar',
    );
    expect(IntervalometerPolicy.formatCountdownSubtitle(2, 3, 'CAPTURING')).toBe(
      'Capturando foto 2 de 3…',
    );
  });
});
