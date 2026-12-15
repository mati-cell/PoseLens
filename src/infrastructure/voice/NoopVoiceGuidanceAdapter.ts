import type { VoiceGuidancePort } from '@domain/index';

export class NoopVoiceGuidanceAdapter implements VoiceGuidancePort {
  async speak(_instruction: string): Promise<void> {
    // Intentional no-op for headless or muted environments.
  }

  async stop(): Promise<void> {
    // Intentional no-op.
  }
}
