import type * as SensorsModule from 'expo-sensors';
import type {
  AccelerometerSample,
  HorizonSensorPort,
  HorizonSensorSubscription,
} from '@domain/index';

export const DEFAULT_ACCELEROMETER_INTERVAL_MS = 110;

export interface AccelerometerDriver {
  isAvailableAsync(): Promise<boolean>;
  setUpdateInterval(intervalMs: number): void;
  addListener(listener: (sample: AccelerometerSample) => void): HorizonSensorSubscription;
}

export class ExpoAccelerometerAdapter implements HorizonSensorPort {
  constructor(private readonly driver: AccelerometerDriver) {}

  async isAvailable(): Promise<boolean> {
    try {
      return await this.driver.isAvailableAsync();
    } catch {
      return false;
    }
  }

  subscribe(
    onSample: (sample: AccelerometerSample) => void,
    intervalMs: number = DEFAULT_ACCELEROMETER_INTERVAL_MS,
  ): HorizonSensorSubscription {
    try {
      this.driver.setUpdateInterval(intervalMs);
      const sub = this.driver.addListener((measurement) => {
        onSample({
          x: measurement.x,
          y: measurement.y,
          z: measurement.z,
        });
      });

      return {
        remove: () => {
          try {
            sub.remove();
          } catch {
            // Safe cleanup if underlying native listener is already detached.
          }
        },
      };
    } catch {
      return {
        remove: () => undefined,
      };
    }
  }
}

export function createExpoAccelerometerDriver(): AccelerometerDriver {
  const { Accelerometer } = require('expo-sensors') as typeof SensorsModule;
  return {
    isAvailableAsync: () => Accelerometer.isAvailableAsync(),
    setUpdateInterval: (intervalMs) => Accelerometer.setUpdateInterval(intervalMs),
    addListener: (listener) => Accelerometer.addListener(listener),
  };
}
