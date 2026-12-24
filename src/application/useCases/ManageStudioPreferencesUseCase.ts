import type { StudioPreferences } from '@domain/models/StudioPreferences';
import type { PreferencesPort } from '@domain/ports/PreferencesPort';
import { MAX_BURST_SHOTS, MIN_BURST_SHOTS } from '@domain/validation/BurstValidator';
import { CameraFlashPolicy } from '@domain/validation/CameraFlashPolicy';
import { CaptureTimerPolicy } from '@domain/validation/CaptureTimerPolicy';
import { FavoritePosesPolicy } from '@domain/validation/FavoritePosesPolicy';
import { IntervalometerPolicy } from '@domain/validation/IntervalometerPolicy';
import { OverlayDisplayPolicy } from '@domain/validation/OverlayDisplayPolicy';

function clampBurstCount(count: number): number {
  if (!Number.isFinite(count)) {
    return 4;
  }
  return Math.min(MAX_BURST_SHOTS, Math.max(MIN_BURST_SHOTS, Math.round(count)));
}

function sanitizePreferences(prefs: StudioPreferences): StudioPreferences {
  return Object.freeze({
    voiceEnabled: Boolean(prefs.voiceEnabled),
    showCompositionGrid: Boolean(prefs.showCompositionGrid),
    timerSeconds: CaptureTimerPolicy.normalize(prefs.timerSeconds),
    intervalShotCount: IntervalometerPolicy.sanitizeShotCount(prefs.intervalShotCount),
    intervalSeconds: IntervalometerPolicy.sanitizeIntervalSeconds(prefs.intervalSeconds),
    burstCount: clampBurstCount(prefs.burstCount),
    hasCompletedOnboarding: Boolean(prefs.hasCompletedOnboarding),
    subjectGender: prefs.subjectGender === 'FEMALE' ? 'FEMALE' : 'MALE',
    overlayOpacity: OverlayDisplayPolicy.clampOpacity(prefs.overlayOpacity),
    overlayMirrored: Boolean(prefs.overlayMirrored),
    flashMode: CameraFlashPolicy.sanitize(prefs.flashMode),
    selectedPoseId:
      typeof prefs.selectedPoseId === 'string' && prefs.selectedPoseId.trim().length > 0
        ? prefs.selectedPoseId.trim()
        : null,
    favoritePoseIds: FavoritePosesPolicy.sanitizeFavoritePoseIds(prefs.favoritePoseIds),
  });
}

export class ManageStudioPreferencesUseCase {
  constructor(private readonly preferencesPort: PreferencesPort) {}

  async loadPreferences(): Promise<StudioPreferences> {
    const raw = await this.preferencesPort.load();
    return sanitizePreferences(raw);
  }

  async savePreferences(preferences: StudioPreferences): Promise<StudioPreferences> {
    const sanitized = sanitizePreferences(preferences);
    await this.preferencesPort.save(sanitized);
    return sanitized;
  }
}
