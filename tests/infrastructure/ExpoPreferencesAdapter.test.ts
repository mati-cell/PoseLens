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
          timerSeconds: 5,
        }),
      ),
      writeJson: vi.fn(),
    };

    const adapter = new ExpoPreferencesAdapter(driver);
    const prefs = await adapter.load();

    expect(prefs).toEqual({
      voiceEnabled: false,
      showGrid: true,
      timerSeconds: 5,
      burstCount: 4,
      hasCompletedOnboarding: false,
      subjectGender: 'MALE',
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
      showGrid: false,
      timerSeconds: 10,
      burstCount: 6,
      hasCompletedOnboarding: true,
      subjectGender: 'FEMALE',
    });

    expect(driver.writeJson).toHaveBeenCalledTimes(1);
  });
});
