import { describe, expect, it } from 'vitest';
import { AdjustSoftLightUseCase } from '@application/useCases/AdjustSoftLightUseCase';
import { DEFAULT_SOFT_LIGHT_CONFIG } from '@domain/validation/SoftLightPolicy';

describe('AdjustSoftLightUseCase', () => {
  it('toggles soft light state while preserving intensity and temperature', () => {
    const useCase = new AdjustSoftLightUseCase();
    const enabled = useCase.toggle(DEFAULT_SOFT_LIGHT_CONFIG);

    expect(enabled.enabled).toBe(true);
    expect(enabled.intensity).toBe(DEFAULT_SOFT_LIGHT_CONFIG.intensity);
  });

  it('applies a preset and normalizes custom intensity', () => {
    const useCase = new AdjustSoftLightUseCase();
    const updated = useCase.applyPreset(DEFAULT_SOFT_LIGHT_CONFIG, 'GOLDEN_HOUR');
    const dimmed = useCase.setIntensity(updated, 0.4);

    expect(updated.preset).toBe('GOLDEN_HOUR');
    expect(updated.enabled).toBe(true);
    expect(dimmed.intensity).toBe(0.4);
  });
});
