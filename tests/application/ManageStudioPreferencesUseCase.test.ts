import { describe, expect, it, vi } from 'vitest';
import { ManageStudioPreferencesUseCase } from '@application/useCases/ManageStudioPreferencesUseCase';
import { DEFAULT_STUDIO_PREFERENCES } from '@domain/models/StudioPreferences';
import type { PreferencesPort } from '@domain/ports/PreferencesPort';

describe('ManageStudioPreferencesUseCase', () => {
  it('loads and sanitizes stored preferences including overlay opacity and mirror', async () => {
    const port: PreferencesPort = {
      load: vi.fn().mockResolvedValue({
        voiceEnabled: false,
        showGrid: true,
        timerSeconds: 99,
        burstCount: 15,
        hasCompletedOnboarding: true,
        subjectGender: 'MALE',
        overlayOpacity: 2.5,
        overlayMirrored: true,
        selectedPoseId: 'leaning_wall_shoulder',
      }),
      save: vi.fn().mockResolvedValue(undefined),
    };

    const useCase = new ManageStudioPreferencesUseCase(port);
    const loaded = await useCase.loadPreferences();

    expect(loaded.voiceEnabled).toBe(false);
    expect(loaded.showGrid).toBe(true);
    expect(loaded.timerSeconds).toBe(0);
    expect(loaded.burstCount).toBe(10);
    expect(loaded.hasCompletedOnboarding).toBe(true);
    expect(loaded.subjectGender).toBe('MALE');
    expect(loaded.overlayOpacity).toBe(0.9);
    expect(loaded.overlayMirrored).toBe(true);
    expect(loaded.selectedPoseId).toBe('leaning_wall_shoulder');
  });

  it('normalizes and persists preferences via PreferencesPort', async () => {
    const port: PreferencesPort = {
      load: vi.fn(),
      save: vi.fn().mockResolvedValue(undefined),
    };

    const useCase = new ManageStudioPreferencesUseCase(port);
    const saved = await useCase.savePreferences({
      ...DEFAULT_STUDIO_PREFERENCES,
      timerSeconds: 5,
      burstCount: 1,
      overlayOpacity: 0.01,
      overlayMirrored: true,
    });

    expect(saved.timerSeconds).toBe(5);
    expect(saved.burstCount).toBe(2);
    expect(saved.overlayOpacity).toBe(0.1);
    expect(saved.overlayMirrored).toBe(true);
    expect(port.save).toHaveBeenCalledWith(saved);
  });
});
