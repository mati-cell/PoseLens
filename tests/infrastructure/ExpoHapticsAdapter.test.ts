import { describe, expect, it, vi } from 'vitest';
import { ExpoHapticsAdapter, type HapticsDriver } from '@infrastructure/haptics/ExpoHapticsAdapter';

describe('ExpoHapticsAdapter', () => {
  it('triggers light impact and success notification through driver', async () => {
    const driver: HapticsDriver = {
      impactLight: vi.fn().mockResolvedValue(undefined),
      notifySuccess: vi.fn().mockResolvedValue(undefined),
    };

    const adapter = new ExpoHapticsAdapter(driver);
    await adapter.triggerLight();
    await adapter.triggerSuccess();

    expect(driver.impactLight).toHaveBeenCalledTimes(1);
    expect(driver.notifySuccess).toHaveBeenCalledTimes(1);
  });
});
