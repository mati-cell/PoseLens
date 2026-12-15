export type SoftLightPreset = 'WARM' | 'NEUTRAL' | 'COOL' | 'GOLDEN_HOUR';

export interface SoftLightConfig {
  readonly enabled: boolean;
  readonly intensity: number;
  readonly colorTemperatureKelvin: number;
  readonly preset: SoftLightPreset;
}
