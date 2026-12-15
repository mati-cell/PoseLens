import { describe, expect, it, vi } from 'vitest';
import {
  ExpoVoiceGuidanceAdapter,
  type SpeechDriver,
} from '@infrastructure/voice/ExpoVoiceGuidanceAdapter';

describe('ExpoVoiceGuidanceAdapter', () => {
  it('stops previous speech and speaks new instruction with Spanish locale', async () => {
    const driver: SpeechDriver = {
      speak: vi.fn(),
      stop: vi.fn().mockResolvedValue(undefined),
    };

    const adapter = new ExpoVoiceGuidanceAdapter(driver);
    await adapter.speak('Inclina el rostro levemente.');

    expect(driver.stop).toHaveBeenCalledTimes(1);
    expect(driver.speak).toHaveBeenCalledWith(
      'Inclina el rostro levemente.',
      expect.objectContaining({ language: 'es-ES' }),
    );
  });

  it('ignores empty or whitespace-only instructions', async () => {
    const driver: SpeechDriver = {
      speak: vi.fn(),
      stop: vi.fn().mockResolvedValue(undefined),
    };

    const adapter = new ExpoVoiceGuidanceAdapter(driver);
    await adapter.speak('   ');

    expect(driver.speak).not.toHaveBeenCalled();
  });

  it('delegates stop() to the underlying speech driver', async () => {
    const driver: SpeechDriver = {
      speak: vi.fn(),
      stop: vi.fn().mockResolvedValue(undefined),
    };

    const adapter = new ExpoVoiceGuidanceAdapter(driver);
    await adapter.stop();

    expect(driver.stop).toHaveBeenCalledTimes(1);
  });
});
