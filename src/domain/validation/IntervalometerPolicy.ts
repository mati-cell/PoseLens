import {
  type CaptureTimerSeconds,
  CaptureTimerPolicy,
} from '@domain/validation/CaptureTimerPolicy';

export const INTERVAL_SHOT_COUNT_OPTIONS = [1, 3, 5, 8] as const;
export const INTERVAL_GAP_SECONDS_OPTIONS = [2, 3, 5, 10] as const;

export type IntervalShotCount = (typeof INTERVAL_SHOT_COUNT_OPTIONS)[number];
export type IntervalGapSeconds = (typeof INTERVAL_GAP_SECONDS_OPTIONS)[number];
export type IntervalCountdownPhase = 'LEAD_IN' | 'BETWEEN_SHOTS' | 'CAPTURING';

export interface IntervalometerConfig {
  readonly leadInSeconds: CaptureTimerSeconds;
  readonly shotCount: IntervalShotCount;
  readonly intervalSeconds: IntervalGapSeconds;
}

export const DEFAULT_INTERVAL_SHOT_COUNT: IntervalShotCount = 1;
export const DEFAULT_INTERVAL_GAP_SECONDS: IntervalGapSeconds = 3;

export const DEFAULT_INTERVALOMETER_CONFIG: IntervalometerConfig = Object.freeze({
  leadInSeconds: 0,
  shotCount: DEFAULT_INTERVAL_SHOT_COUNT,
  intervalSeconds: DEFAULT_INTERVAL_GAP_SECONDS,
});

/**
 * Pure domain rules for multi-shot timer / intervalometer scheduling and status formatting.
 */
export const IntervalometerPolicy = {
  sanitizeShotCount(raw: unknown): IntervalShotCount {
    if (
      typeof raw === 'number' &&
      INTERVAL_SHOT_COUNT_OPTIONS.includes(raw as IntervalShotCount)
    ) {
      return raw as IntervalShotCount;
    }
    return DEFAULT_INTERVAL_SHOT_COUNT;
  },

  sanitizeIntervalSeconds(raw: unknown): IntervalGapSeconds {
    if (
      typeof raw === 'number' &&
      INTERVAL_GAP_SECONDS_OPTIONS.includes(raw as IntervalGapSeconds)
    ) {
      return raw as IntervalGapSeconds;
    }
    return DEFAULT_INTERVAL_GAP_SECONDS;
  },

  sanitizeConfig(raw: unknown): IntervalometerConfig {
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
      return DEFAULT_INTERVALOMETER_CONFIG;
    }
    const candidate = raw as {
      readonly leadInSeconds?: unknown;
      readonly shotCount?: unknown;
      readonly intervalSeconds?: unknown;
    };
    const leadIn =
      typeof candidate.leadInSeconds === 'number'
        ? CaptureTimerPolicy.normalize(candidate.leadInSeconds)
        : 0;

    return {
      leadInSeconds: leadIn,
      shotCount: IntervalometerPolicy.sanitizeShotCount(candidate.shotCount),
      intervalSeconds: IntervalometerPolicy.sanitizeIntervalSeconds(candidate.intervalSeconds),
    };
  },

  isIntervalActive(config: IntervalometerConfig): boolean {
    return config.shotCount > 1;
  },

  isArmed(config: IntervalometerConfig): boolean {
    return config.leadInSeconds > 0 || config.shotCount > 1;
  },

  getWaitSecondsForShot(config: IntervalometerConfig, shotNumber1Based: number): number {
    if (shotNumber1Based <= 1) {
      return config.leadInSeconds;
    }
    return config.intervalSeconds;
  },

  formatTopBadgeLabel(config: IntervalometerConfig): string | null {
    if (!IntervalometerPolicy.isArmed(config)) {
      return null;
    }
    if (config.shotCount > 1) {
      return `${config.shotCount}×${config.intervalSeconds}s`;
    }
    return `${config.leadInSeconds}s`;
  },

  formatConfigSummary(config: IntervalometerConfig): string {
    if (config.shotCount <= 1) {
      if (config.leadInSeconds === 0) {
        return 'Disparo inmediato · 1 foto';
      }
      return `Espera ${config.leadInSeconds}s · 1 foto`;
    }
    if (config.leadInSeconds === 0) {
      return `${config.shotCount} fotos cada ${config.intervalSeconds}s (1.ª al instante)`;
    }
    return `${config.shotCount} fotos cada ${config.intervalSeconds}s · Espera inicial ${config.leadInSeconds}s`;
  },

  formatCountdownSubtitle(
    shotNumber1Based: number,
    totalShots: number,
    phase: IntervalCountdownPhase,
  ): string {
    if (totalShots <= 1) {
      return phase === 'CAPTURING' ? 'Capturando…' : 'Toca para cancelar';
    }
    if (phase === 'CAPTURING') {
      return `Capturando foto ${shotNumber1Based} de ${totalShots}…`;
    }
    if (phase === 'LEAD_IN') {
      return `Preparate · Foto ${shotNumber1Based} de ${totalShots} · Toca para cancelar`;
    }
    return `Foto ${shotNumber1Based} de ${totalShots} · Toca para cancelar`;
  },
};
