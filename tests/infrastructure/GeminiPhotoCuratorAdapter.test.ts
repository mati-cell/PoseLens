import { describe, expect, it, vi } from 'vitest';
import type { ShotCandidate } from '@domain/models/ShotCandidate';
import { InfrastructureError } from '@infrastructure/errors/InfrastructureError';
import {
  GeminiPhotoCuratorAdapter,
  type ShotImageLoader,
} from '@infrastructure/gemini/GeminiPhotoCuratorAdapter';

function makeShots(count: number): ShotCandidate[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `shot-${idx + 1}`,
    uri: `file:///shot-${idx + 1}.jpg`,
    capturedAtEpochMs: 1_700_000_000_000 + idx * 150,
    width: 1080,
    height: 1920,
  }));
}

describe('GeminiPhotoCuratorAdapter', () => {
  it('loads shot images, calls Gemini API, and parses curated results', async () => {
    const shots = makeShots(2);
    const imageLoader: ShotImageLoader = {
      loadBase64: vi.fn().mockResolvedValue({ base64: 'ZmFrZQ==', mimeType: 'image/jpeg' }),
    };
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify([
                    { shotId: 'shot-1', category: 'POST', score: 95, rationale: 'Nitidez óptima.' },
                    { shotId: 'shot-2', category: 'KEEP', score: 80, rationale: 'Buen respaldo.' },
                  ]),
                },
              ],
            },
          },
        ],
      }),
    });

    const adapter = new GeminiPhotoCuratorAdapter({
      apiKey: 'test-key',
      imageLoader,
      fetchFn: mockFetch as unknown as typeof fetch,
    });

    const results = await adapter.curateBurst(shots);

    expect(imageLoader.loadBase64).toHaveBeenCalledTimes(2);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(results).toHaveLength(2);
    expect(results[0]?.category).toBe('POST');
  });

  it('throws InfrastructureError when loading a shot image fails', async () => {
    const imageLoader: ShotImageLoader = {
      loadBase64: vi.fn().mockRejectedValue(new Error('File not found')),
    };
    const adapter = new GeminiPhotoCuratorAdapter({
      apiKey: 'test-key',
      imageLoader,
      fetchFn: vi.fn() as unknown as typeof fetch,
    });

    await expect(adapter.curateBurst(makeShots(2))).rejects.toThrow(InfrastructureError);
  });
});
