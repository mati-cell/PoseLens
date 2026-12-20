import type { AccelerometerSample } from '@domain/validation/HorizonLevelPolicy';

export interface HorizonSensorSubscription {
  remove(): void;
}

export interface HorizonSensorPort {
  isAvailable(): Promise<boolean>;
  subscribe(
    onSample: (sample: AccelerometerSample) => void,
    intervalMs?: number,
  ): HorizonSensorSubscription;
}
