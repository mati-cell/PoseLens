import type * as BrightnessModule from 'expo-brightness';
import type { SoftLightConfig } from '@domain/index';

export interface BrightnessDriver {
  getBrightnessAsync(): Promise<number>;
  setBrightnessAsync(value: number): Promise<void>;
}

export class ExpoSoftLightBrightnessAdapter {
  private previousBrightness: number | null = null;

  constructor(private readonly driver: BrightnessDriver) {}

  async syncWithConfig(config: SoftLightConfig): Promise<void> {
    if (config.enabled) {
      if (this.previousBrightness === null) {
        this.previousBrightness = await this.driver.getBrightnessAsync();
      }
      const targetBrightness = Math.min(1, Math.max(0.35, 0.4 + config.intensity * 0.6));
      await this.driver.setBrightnessAsync(targetBrightness);
      return;
    }

    if (this.previousBrightness !== null) {
      const restore = this.previousBrightness;
      this.previousBrightness = null;
      await this.driver.setBrightnessAsync(restore);
    }
  }
}

export function createExpoBrightnessDriver(): BrightnessDriver {
  const Brightness = require('expo-brightness') as typeof BrightnessModule;
  return {
    getBrightnessAsync: () => Brightness.getBrightnessAsync(),
    setBrightnessAsync: (value) => Brightness.setBrightnessAsync(value),
  };
}
