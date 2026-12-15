import type * as HapticsModule from 'expo-haptics';
import type { HapticsPort } from '@domain/index';

export interface HapticsDriver {
  impactLight(): Promise<void>;
  notifySuccess(): Promise<void>;
}

export class ExpoHapticsAdapter implements HapticsPort {
  constructor(private readonly driver: HapticsDriver) {}

  async triggerLight(): Promise<void> {
    await this.driver.impactLight();
  }

  async triggerSuccess(): Promise<void> {
    await this.driver.notifySuccess();
  }
}

export function createExpoHapticsDriver(): HapticsDriver {
  const Haptics = require('expo-haptics') as typeof HapticsModule;
  return {
    impactLight: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
    notifySuccess: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  };
}
