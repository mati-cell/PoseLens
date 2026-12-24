import { describe, expect, it, vi } from 'vitest';
import { InfrastructureError } from '@infrastructure/errors/InfrastructureError';
import { GeminiHttpClient } from '@infrastructure/gemini/GeminiHttpClient';

describe('GeminiHttpClient', () => {
  it('throws InfrastructureError on network failure', async () => {
    const fetchFn = vi.fn().mockRejectedValue(new Error('Connection reset'));
    const client = new GeminiHttpClient({
      apiKey: 'test-key',
      fetchFn: fetchFn as unknown as typeof fetch,
    });

    await expect(client.generateJsonText([{ text: 'hello' }])).rejects.toThrow(InfrastructureError);
  });

  it('throws InfrastructureError when candidates array is empty', async () => {
    const fetchFn = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ candidates: [] }),
    });
    const client = new GeminiHttpClient({
      apiKey: 'test-key',
      fetchFn: fetchFn as unknown as typeof fetch,
    });

    await expect(client.generateJsonText([{ text: 'hello' }])).rejects.toThrow(InfrastructureError);
  });

  it('targets the configured Gemini model endpoint with JSON generationConfig', async () => {
    const fetchFn = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: '{"ok":true}' }] } }],
      }),
    });

    const client = new GeminiHttpClient({
      apiKey: 'secret-key',
      model: 'gemini-2.5-pro',
      fetchFn: fetchFn as unknown as typeof fetch,
    });

    const result = await client.generateJsonText([{ text: 'ping' }]);

    expect(result).toBe('{"ok":true}');
    expect(fetchFn).toHaveBeenCalledWith(
      expect.stringContaining('models/gemini-2.5-pro:generateContent?key=secret-key'),
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('constructs with empty key when resolveApiKey is provided and fails lazily only if key remains missing at request time', async () => {
    let runtimeKey = '';
    const fetchFn = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: '{"ok":true}' }] } }],
      }),
    });

    const client = new GeminiHttpClient({
      resolveApiKey: async () => runtimeKey,
      fetchFn: fetchFn as unknown as typeof fetch,
    });

    await expect(client.generateJsonText([{ text: 'hello' }])).rejects.toMatchObject({
      code: 'MISSING_GEMINI_API_KEY',
    });

    runtimeKey = 'runtime-updated-key-1234';
    const response = await client.generateJsonText([{ text: 'hello' }]);

    expect(response).toBe('{"ok":true}');
    expect(fetchFn).toHaveBeenCalledWith(
      expect.stringContaining('key=runtime-updated-key-1234'),
      expect.objectContaining({ method: 'POST' }),
    );
  });
});
