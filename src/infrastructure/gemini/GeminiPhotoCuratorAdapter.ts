import type { CuratedShotResult, PhotoCuratorPort, ShotCandidate } from '@domain/index';
import { InfrastructureError } from '@infrastructure/errors/InfrastructureError';
import { type GeminiClientOptions, GeminiHttpClient, type GeminiPart } from './GeminiHttpClient';
import { GeminiResponseParser } from './GeminiResponseParser';

export interface ShotImageLoader {
  loadBase64(uri: string): Promise<{ readonly base64: string; readonly mimeType: 'image/jpeg' | 'image/png' }>;
}

export interface GeminiPhotoCuratorOptions extends GeminiClientOptions {
  readonly imageLoader: ShotImageLoader;
}

export class GeminiPhotoCuratorAdapter implements PhotoCuratorPort {
  private readonly client: GeminiHttpClient;
  private readonly imageLoader: ShotImageLoader;

  constructor(options: GeminiPhotoCuratorOptions) {
    this.client = new GeminiHttpClient(options);
    this.imageLoader = options.imageLoader;
  }

  async curateBurst(shots: readonly ShotCandidate[]): Promise<readonly CuratedShotResult[]> {
    const prompt = [
      'Evaluate this burst of photos and classify each shotId as POST, KEEP, or DELETE.',
      'Score each from 0 to 100 based on sharpness, eye contact, expression, and lighting.',
      'Respond ONLY with a JSON array of objects:',
      '[{"shotId":"...","category":"POST|KEEP|DELETE","score":0-100,"rationale":"short reason in Spanish"}]',
    ].join(' ');

    const parts: GeminiPart[] = [{ text: prompt }];

    for (const shot of shots) {
      try {
        const loaded = await this.imageLoader.loadBase64(shot.uri);
        parts.push({ text: `shotId: ${shot.id}` });
        parts.push({ inlineData: { mimeType: loaded.mimeType, data: loaded.base64 } });
      } catch (error) {
        const reason = error instanceof Error ? error.message : 'Unknown error';
        throw new InfrastructureError(
          'SHOT_IMAGE_LOAD_FAILED',
          `Failed to load image for shot "${shot.id}": ${reason}`,
        );
      }
    }

    const rawText = await this.client.generateJsonText(parts);
    return GeminiResponseParser.parseCuratedBurst(rawText);
  }
}
