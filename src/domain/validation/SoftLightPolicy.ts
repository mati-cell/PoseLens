import type { SoftLightConfig, SoftLightPreset } from '@domain/models/SoftLightConfig';

export const MIN_SOFT_LIGHT_INTENSITY = 0;
export const MAX_SOFT_LIGHT_INTENSITY = 1;
export const MIN_COLOR_TEMP_KELVIN = 2700;
export const MAX_COLOR_TEMP_KELVIN = 6500;

const PRESET_KELVIN_MAP: Record<SoftLightPreset, number> = {
  WARM: 2900,
  GOLDEN_HOUR: 3200,
  NEUTRAL: 4500,
  COOL: 6000,
};

export const DEFAULT_SOFT_LIGHT_CONFIG: SoftLightConfig = Object.freeze({
  enabled: false,
  intensity: 0.65,
  colorTemperatureKelvin: PRESET_KELVIN_MAP.NEUTRAL,
  preset: 'NEUTRAL',
});

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.min(max, Math.max(min, value));
}

function toHexByte(channel: number): string {
  return Math.round(clamp(channel, 0, 255))
    .toString(16)
    .padStart(2, '0')
    .toUpperCase();
}

export const SoftLightPolicy = {
  normalize(config: SoftLightConfig): SoftLightConfig {
    return Object.freeze({
      enabled: Boolean(config.enabled),
      intensity: clamp(config.intensity, MIN_SOFT_LIGHT_INTENSITY, MAX_SOFT_LIGHT_INTENSITY),
      colorTemperatureKelvin: Math.round(
        clamp(config.colorTemperatureKelvin, MIN_COLOR_TEMP_KELVIN, MAX_COLOR_TEMP_KELVIN),
      ),
      preset: config.preset,
    });
  },

  fromPreset(preset: SoftLightPreset, enabled = true, intensity = 0.7): SoftLightConfig {
    return SoftLightPolicy.normalize({
      enabled,
      intensity,
      colorTemperatureKelvin: PRESET_KELVIN_MAP[preset],
      preset,
    });
  },

  resolveTintHex(kelvin: number): string {
    const clampedKelvin = clamp(kelvin, MIN_COLOR_TEMP_KELVIN, MAX_COLOR_TEMP_KELVIN);
    const ratio =
      (clampedKelvin - MIN_COLOR_TEMP_KELVIN) / (MAX_COLOR_TEMP_KELVIN - MIN_COLOR_TEMP_KELVIN);

    // Interpolate smoothly from warm amber (#FFD1A1) to crisp daylight (#EAF2FF)
    const red = 255 + (234 - 255) * ratio;
    const green = 209 + (242 - 209) * ratio;
    const blue = 161 + (255 - 161) * ratio;

    return `#${toHexByte(red)}${toHexByte(green)}${toHexByte(blue)}`;
  },
};
