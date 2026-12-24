import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_STUDIO_PREFERENCES } from '@domain/models/StudioPreferences';
import {
  ExpoPreferencesAdapter,
  type PreferencesStorageDriver,
} from '@infrastructure/storage/ExpoPreferencesAdapter';

describe('ExpoPreferencesAdapter', () => {
  it('returns default preferences when no file exists yet', async () => {
    const driver: PreferencesStorageDriver = {
      readJson: vi.fn().mockResolvedValue(null),
      writeJson: vi.fn(),
    };

    const adapter = new ExpoPreferencesAdapter(driver);
    const prefs = await adapter.load();

    expect(prefs).toEqual(DEFAULT_STUDIO_PREFERENCES);
  });

  it('merges partial persisted JSON with defaults safely', async () => {
    const driver: PreferencesStorageDriver = {
      readJson: vi.fn().mockResolvedValue(
        JSON.stringify({
          voiceEnabled: false,
          showCompositionGrid: 'invalid',
          timerSeconds: 5,
          intervalShotCount: 5,
          intervalSeconds: 2,
          overlayOpacity: 0.7,
          overlayMirrored: true,
          favoritePoseIds: ['standing_pockets_stride', 'bad_entry', 42],
        }),
      ),
      writeJson: vi.fn(),
    };

    const adapter = new ExpoPreferencesAdapter(driver);
    const prefs = await adapter.load();

    expect(prefs).toEqual({
      ...DEFAULT_STUDIO_PREFERENCES,
      voiceEnabled: false,
      showCompositionGrid: false,
      timerSeconds: 5,
      intervalShotCount: 5,
      intervalSeconds: 2,
      overlayOpacity: 0.7,
      overlayMirrored: true,
      favoritePoseIds: ['standing_pockets_stride'],
    });
  });

  it('falls back to defaults on corrupted JSON without crashing', async () => {
    const driver: PreferencesStorageDriver = {
      readJson: vi.fn().mockResolvedValue('{bad-json'),
      writeJson: vi.fn(),
    };

    const adapter = new ExpoPreferencesAdapter(driver);
    const prefs = await adapter.load();

    expect(prefs).toEqual(DEFAULT_STUDIO_PREFERENCES);
  });

  it('serializes preferences to storage driver on save', async () => {
    const driver: PreferencesStorageDriver = {
      readJson: vi.fn(),
      writeJson: vi.fn().mockResolvedValue(undefined),
    };

    const adapter = new ExpoPreferencesAdapter(driver);
    await adapter.save({
      voiceEnabled: false,
      showCompositionGrid: true,
      timerSeconds: 10,
      intervalShotCount: 3,
      intervalSeconds: 5,
      burstCount: 6,
      hasCompletedOnboarding: true,
      subjectGender: 'MALE',
      overlayOpacity: 0.2,
      overlayMirrored: true,
      flashMode: 'auto',
      selectedPoseId: 'selfie_high_three_quarter',
      favoritePoseIds: ['selfie_high_three_quarter'],
    });

    expect(driver.writeJson).toHaveBeenCalledTimes(1);
    expect(driver.writeJson).toHaveBeenCalledWith(expect.stringContaining('"showCompositionGrid":true'));
  });
});
