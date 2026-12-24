import type { PoseGuideId, PoseSubjectGender } from '@domain/models/PoseGuide';
import {
  type CameraFlashMode,
  DEFAULT_CAMERA_FLASH_MODE,
} from '@domain/validation/CameraFlashPolicy';
import type { CaptureTimerSeconds } from '@domain/validation/CaptureTimerPolicy';
import {
  DEFAULT_INTERVAL_GAP_SECONDS,
  DEFAULT_INTERVAL_SHOT_COUNT,
  type IntervalGapSeconds,
  type IntervalShotCount,
} from '@domain/validation/IntervalometerPolicy';
import { DEFAULT_OVERLAY_OPACITY } from '@domain/validation/OverlayDisplayPolicy';

export interface StudioPreferences {
  readonly voiceEnabled: boolean;
  readonly showCompositionGrid: boolean;
  readonly timerSeconds: CaptureTimerSeconds;
  readonly intervalShotCount: IntervalShotCount;
  readonly intervalSeconds: IntervalGapSeconds;
  readonly burstCount: number;
  readonly hasCompletedOnboarding: boolean;
  readonly subjectGender: PoseSubjectGender;
  readonly overlayOpacity: number;
  readonly overlayMirrored: boolean;
  readonly flashMode: CameraFlashMode;
  readonly selectedPoseId: string | null;
  readonly favoritePoseIds: readonly PoseGuideId[];
}

export const DEFAULT_STUDIO_PREFERENCES: StudioPreferences = Object.freeze({
  voiceEnabled: false,
  showCompositionGrid: false,
  timerSeconds: 0,
  intervalShotCount: DEFAULT_INTERVAL_SHOT_COUNT,
  intervalSeconds: DEFAULT_INTERVAL_GAP_SECONDS,
  burstCount: 4,
  hasCompletedOnboarding: false,
  subjectGender: 'MALE',
  overlayOpacity: DEFAULT_OVERLAY_OPACITY,
  overlayMirrored: false,
  flashMode: DEFAULT_CAMERA_FLASH_MODE,
  selectedPoseId: 'standing_pockets_stride',
  favoritePoseIds: [],
});
