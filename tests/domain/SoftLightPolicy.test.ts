import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SOFT_LIGHT_CONFIG,
  MAX_COLOR_TEMP_KELVIN,
  MIN_COLOR_TEMP_KELVIN,
  SoftLightPolicy,
} from '@domain/validation/SoftLightPolicy';

describe('SoftLightPolicy', () => {
  it('provides a disabled neutral default configuration', () => {
    expect(DEFAULT_SOFT_LIGHT_CONFIG.enabled).toBe(false);
    expect(DEFAULT_SOFT_LIGHT_CONFIG.preset).toBe('NEUTRAL');
    expect(DEFAULT_SOFT_LIGHT_CONFIG.intensity).toBe(0.65);
  });

  it('clamps intensity between 0 and 1', () => {
    const low = SoftLightPolicy.normalize({
      enabled: true,
      intensity: -0.4,
      colorTemperatureKelvin: 4500,
      preset: 'NEUTRAL',
    });
    const high = SoftLightPolicy.normalize({
      enabled: true,
      intensity: 1.8,
      colorTemperatureKelvin: 4500,
      preset: 'NEUTRAL',
    });

    expect(low.intensity).toBe(0);
    expect(high.intensity).toBe(1);
  });

  it('clamps color temperature between 2700K and 6500K', () => {
    const tooWarm = SoftLightPolicy.normalize({
      enabled: true,
      intensity: 0.5,
      colorTemperatureKelvin: 1200,
      preset: 'WARM',
    });
    const tooCool = SoftLightPolicy.normalize({
      enabled: true,
      intensity: 0.5,
      colorTemperatureKelvin: 9000,
      preset: 'COOL',
    });

    expect(tooWarm.colorTemperatureKelvin).toBe(MIN_COLOR_TEMP_KELVIN);
    expect(tooCool.colorTemperatureKelvin).toBe(MAX_COLOR_TEMP_KELVIN);
  });

  it('applies preset color temperatures cleanly', () => {
    const golden = SoftLightPolicy.fromPreset('GOLDEN_HOUR', true);
    const cool = SoftLightPolicy.fromPreset('COOL', true);

    expect(golden.enabled).toBe(true);
    expect(golden.colorTemperatureKelvin).toBe(3200);
    expect(cool.colorTemperatureKelvin).toBe(6000);
  });

  it('computes a valid hex tint color for any temperature', () => {
    const warmHex = SoftLightPolicy.resolveTintHex(2700);
    const coolHex = SoftLightPolicy.resolveTintHex(6500);

    expect(warmHex).toMatch(/^#[0-9A-F]{6}$/i);
    expect(coolHex).toMatch(/^#[0-9A-F]{6}$/i);
    expect(warmHex).not.toBe(coolHex);
  });
});
