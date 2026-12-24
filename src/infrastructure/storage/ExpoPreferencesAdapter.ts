import type * as FileSystemModule from 'expo-file-system';
import {
  CameraFlashPolicy,
  CaptureTimerPolicy,
  DEFAULT_STUDIO_PREFERENCES,
  FavoritePosesPolicy,
  IntervalometerPolicy,
  type PreferencesPort,
  type StudioPreferences,
} from '@domain/index';

const PREFERENCES_FILENAME = 'poselens-preferences.json';

export interface PreferencesStorageDriver {
  readJson(): Promise<string | null>;
  writeJson(serialized: string): Promise<void>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export class ExpoPreferencesAdapter implements PreferencesPort {
  constructor(private readonly driver: PreferencesStorageDriver) {}

  async load(): Promise<StudioPreferences> {
    const raw = await this.driver.readJson();
    if (!raw || raw.trim().length === 0) {
      return DEFAULT_STUDIO_PREFERENCES;
    }

    try {
      const parsed: unknown = JSON.parse(raw);
      if (!isRecord(parsed)) {
        return DEFAULT_STUDIO_PREFERENCES;
      }

      return {
        voiceEnabled:
          typeof parsed['voiceEnabled'] === 'boolean'
            ? parsed['voiceEnabled']
            : DEFAULT_STUDIO_PREFERENCES.voiceEnabled,
        showCompositionGrid:
          typeof parsed['showCompositionGrid'] === 'boolean'
            ? parsed['showCompositionGrid']
            : DEFAULT_STUDIO_PREFERENCES.showCompositionGrid,
        timerSeconds:
          typeof parsed['timerSeconds'] === 'number'
            ? CaptureTimerPolicy.normalize(parsed['timerSeconds'])
            : DEFAULT_STUDIO_PREFERENCES.timerSeconds,
        intervalShotCount:
          'intervalShotCount' in parsed
            ? IntervalometerPolicy.sanitizeShotCount(parsed['intervalShotCount'])
            : DEFAULT_STUDIO_PREFERENCES.intervalShotCount,
        intervalSeconds:
          'intervalSeconds' in parsed
            ? IntervalometerPolicy.sanitizeIntervalSeconds(parsed['intervalSeconds'])
            : DEFAULT_STUDIO_PREFERENCES.intervalSeconds,
        burstCount:
          typeof parsed['burstCount'] === 'number'
            ? parsed['burstCount']
            : DEFAULT_STUDIO_PREFERENCES.burstCount,
        hasCompletedOnboarding:
          typeof parsed['hasCompletedOnboarding'] === 'boolean'
            ? parsed['hasCompletedOnboarding']
            : DEFAULT_STUDIO_PREFERENCES.hasCompletedOnboarding,
        subjectGender:
          parsed['subjectGender'] === 'FEMALE' || parsed['subjectGender'] === 'MALE'
            ? parsed['subjectGender']
            : DEFAULT_STUDIO_PREFERENCES.subjectGender,
        overlayOpacity:
          typeof parsed['overlayOpacity'] === 'number'
            ? parsed['overlayOpacity']
            : DEFAULT_STUDIO_PREFERENCES.overlayOpacity,
        overlayMirrored:
          typeof parsed['overlayMirrored'] === 'boolean'
            ? parsed['overlayMirrored']
            : DEFAULT_STUDIO_PREFERENCES.overlayMirrored,
        flashMode: CameraFlashPolicy.sanitize(parsed['flashMode']),
        selectedPoseId:
          parsed['selectedPoseId'] === null || typeof parsed['selectedPoseId'] === 'string'
            ? parsed['selectedPoseId']
            : DEFAULT_STUDIO_PREFERENCES.selectedPoseId,
        favoritePoseIds: FavoritePosesPolicy.sanitizeFavoritePoseIds(parsed['favoritePoseIds']),
      };
    } catch {
      return DEFAULT_STUDIO_PREFERENCES;
    }
  }

  async save(preferences: StudioPreferences): Promise<void> {
    await this.driver.writeJson(JSON.stringify(preferences));
  }
}

export function createExpoPreferencesStorageDriver(): PreferencesStorageDriver {
  const FileSystem = require('expo-file-system') as typeof FileSystemModule;
  const preferencesFile = new FileSystem.File(FileSystem.Paths.document, PREFERENCES_FILENAME);

  return {
    readJson: async () => {
      if (!preferencesFile.exists) {
        return null;
      }
      return preferencesFile.text();
    },
    writeJson: async (serialized) => {
      preferencesFile.write(serialized);
    },
  };
}
