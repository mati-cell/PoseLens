import type { CaptureTimerSeconds } from '@domain/validation/CaptureTimerPolicy';

export interface StudioPreferences {
  readonly voiceEnabled: boolean;
  readonly showGrid: boolean;
  readonly timerSeconds: CaptureTimerSeconds;
  readonly burstCount: number;
  readonly hasCompletedOnboarding: boolean;
}

export const DEFAULT_STUDIO_PREFERENCES: StudioPreferences = Object.freeze({
  voiceEnabled: true,
  showGrid: true,
  timerSeconds: 0,
  burstCount: 4,
  hasCompletedOnboarding: false,
});
