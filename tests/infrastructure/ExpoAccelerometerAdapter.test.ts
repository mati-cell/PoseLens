import { describe, expect, it, vi } from 'vitest';
import {
  type AccelerometerDriver,
  DEFAULT_ACCELEROMETER_INTERVAL_MS,
  ExpoAccelerometerAdapter,
} from '@infrastructure/sensors/ExpoAccelerometerAdapter';

describe('ExpoAccelerometerAdapter', () => {
  it('checks sensor availability and falls back safely when unavailable or failing', async () => {
    const okDriver: AccelerometerDriver = {
      isAvailableAsync: vi.fn().mockResolvedValue(true),
      setUpdateInterval: vi.fn(),
      addListener: vi.fn(),
    };
    const failingDriver: AccelerometerDriver = {
      isAvailableAsync: vi.fn().mockRejectedValue(new Error('No sensor')),
      setUpdateInterval: vi.fn(),
      addListener: vi.fn(),
    };

    expect(await new ExpoAccelerometerAdapter(okDriver).isAvailable()).toBe(true);
    expect(await new ExpoAccelerometerAdapter(failingDriver).isAvailable()).toBe(false);
  });

  it('sets moderate update interval, maps samples cleanly, and detaches subscription safely', () => {
    const removeMock = vi.fn();
    let capturedListener: ((sample: { x: number; y: number; z: number }) => void) | undefined;

    const driver: AccelerometerDriver = {
      isAvailableAsync: vi.fn(),
      setUpdateInterval: vi.fn(),
      addListener: vi.fn((listener) => {
        capturedListener = listener;
        return { remove: removeMock };
      }),
    };

    const adapter = new ExpoAccelerometerAdapter(driver);
    const onSample = vi.fn();
    const sub = adapter.subscribe(onSample);

    expect(driver.setUpdateInterval).toHaveBeenCalledWith(DEFAULT_ACCELEROMETER_INTERVAL_MS);
    capturedListener?.({ x: 0.1, y: 0.98, z: 0.02 });
    expect(onSample).toHaveBeenCalledWith({ x: 0.1, y: 0.98, z: 0.02 });

    sub.remove();
    expect(removeMock).toHaveBeenCalledTimes(1);
  });
});
