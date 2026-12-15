import type { SoftLightConfig, SoftLightPreset } from '@domain/models/SoftLightConfig';
import { SoftLightPolicy } from '@domain/validation/SoftLightPolicy';

export class AdjustSoftLightUseCase {
  toggle(current: SoftLightConfig): SoftLightConfig {
    return SoftLightPolicy.normalize({
      ...current,
      enabled: !current.enabled,
    });
  }

  applyPreset(current: SoftLightConfig, preset: SoftLightPreset): SoftLightConfig {
    return SoftLightPolicy.fromPreset(preset, true, current.intensity);
  }

  setIntensity(current: SoftLightConfig, intensity: number): SoftLightConfig {
    return SoftLightPolicy.normalize({
      ...current,
      intensity,
    });
  }

  setColorTemperature(current: SoftLightConfig, kelvin: number): SoftLightConfig {
    return SoftLightPolicy.normalize({
      ...current,
      colorTemperatureKelvin: kelvin,
    });
  }
}
