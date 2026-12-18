import type { PoseGuideId, PoseSubjectGender } from '@domain/models/PoseGuide';
import type { CaptureTimerSeconds } from '@domain/validation/CaptureTimerPolicy';
import { DEFAULT_OVERLAY_OPACITY } from '@domain/validation/OverlayDisplayPolicy';

export interface StudioPreferences {
  readonly voiceEnabled: boolean;
  readonly showGrid: boolean;
  readonly timerSeconds: CaptureTimerSeconds;
  readonly burstCount: number;
  readonly hasCompletedOnboarding: boolean;
  readonly subjectGender: PoseSubjectGender;
  readonly overlayOpacity: number;
  readonly overlayMirrored: boolean;
  readonly selectedPoseId: string | null;
  readonly favoritePoseIds: readonly PoseGuideId[];
}

export const DEFAULT_STUDIO_PREFERENCES: StudioPreferences = Object.freeze({
  voiceEnabled: false,
  showGrid: true,
  timerSeconds: 0,
  burstCount: 4,
  hasCompletedOnboarding: false,
  subjectGender: 'MALE',
  overlayOpacity: DEFAULT_OVERLAY_OPACITY,
  overlayMirrored: false,
  selectedPoseId: 'standing_pockets_stride',
  favoritePoseIds: [],
});
