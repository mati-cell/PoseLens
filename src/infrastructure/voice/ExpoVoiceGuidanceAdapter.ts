import type { VoiceGuidancePort } from '@domain/index';

export interface SpeechDriver {
  speak(text: string, options: { readonly language: string; readonly rate?: number }): void;
  stop(): Promise<void>;
}

export class ExpoVoiceGuidanceAdapter implements VoiceGuidancePort {
  constructor(
    private readonly driver: SpeechDriver,
    private readonly language = 'es-ES',
  ) {}

  async speak(instruction: string): Promise<void> {
    const trimmed = instruction.trim();
    if (trimmed.length === 0) {
      return;
    }

    await this.driver.stop();
    this.driver.speak(trimmed, {
      language: this.language,
      rate: 1.0,
    });
  }

  async stop(): Promise<void> {
    await this.driver.stop();
  }
}

export function createExpoSpeechDriver(): SpeechDriver {
  // Lazy-require to keep pure Node test runs free of React Native runtime imports.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const Speech = require('expo-speech') as typeof import('expo-speech');
  return {
    speak: (text, options) => Speech.speak(text, options),
    stop: () => Speech.stop(),
  };
}
