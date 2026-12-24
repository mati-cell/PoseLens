import { describe, expect, it, vi } from 'vitest';
import { InfrastructureError } from '@infrastructure/errors/InfrastructureError';
import { GeminiPoseCoachAdapter } from '@infrastructure/gemini/GeminiPoseCoachAdapter';

describe('GeminiPoseCoachAdapter', () => {
  it('throws InfrastructureError when API key is missing', () => {
    expect(() => new GeminiPoseCoachAdapter({ apiKey: '   ' })).toThrow(InfrastructureError);
  });

  it('calls Gemini API and maps response to CoachingFeedback', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    instruction: 'Sube la cámara a la altura de tus ojos.',
                    urgency: 'ADJUST',
                    confidenceScore: 0.92,
                  }),
                },
              ],
            },
          },
        ],
      }),
    });

    const adapter = new GeminiPoseCoachAdapter({
      apiKey: 'test-key',
      model: 'gemini-2.5-flash',
      fetchFn: mockFetch as unknown as typeof fetch,
      nowFn: () => 1_700_000_000_500,
    });

    const feedback = await adapter.analyzeFrame({
      frameBase64: 'ZmFrZQ==',
      mimeType: 'image/jpeg',
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(feedback).toEqual({
      instruction: 'Sube la cámara a la altura de tus ojos.',
      urgency: 'ADJUST',
      confidenceScore: 0.92,
      issuedAtEpochMs: 1_700_000_000_500,
    });
  });

  it('throws InfrastructureError on non-OK HTTP responses', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      statusText: 'Too Many Requests',
    });

    const adapter = new GeminiPoseCoachAdapter({
      apiKey: 'test-key',
      fetchFn: mockFetch as unknown as typeof fetch,
    });

    await expect(
      adapter.analyzeFrame({ frameBase64: 'ZmFrZQ==', mimeType: 'image/jpeg' }),
    ).rejects.toThrow(InfrastructureError);
  });

  it('supports lazy runtime key resolution without throwing on startup construction', async () => {
    let runtimeKey = '';
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    instruction: 'Mantiene postura.',
                    urgency: 'CAPTURE_NOW',
                    confidenceScore: 0.95,
                  }),
                },
              ],
            },
          },
        ],
      }),
    });

    const adapter = new GeminiPoseCoachAdapter({
      resolveApiKey: async () => runtimeKey,
      fetchFn: mockFetch as unknown as typeof fetch,
      nowFn: () => 1_700_000_001_000,
    });

    await expect(
      adapter.analyzeFrame({ frameBase64: 'ZmFrZQ==', mimeType: 'image/jpeg' }),
    ).rejects.toMatchObject({ code: 'MISSING_GEMINI_API_KEY' });

    runtimeKey = 'user-saved-key-12345';
    const feedback = await adapter.analyzeFrame({
      frameBase64: 'ZmFrZQ==',
      mimeType: 'image/jpeg',
    });

    expect(feedback.urgency).toBe('CAPTURE_NOW');
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});
