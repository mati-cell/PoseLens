import { describe, expect, it, vi } from 'vitest';
import {
  ExpoGeminiKeyStorageAdapter,
  type GeminiKeyStorageDriver,
} from '@infrastructure/storage/ExpoGeminiKeyStorageAdapter';

describe('ExpoGeminiKeyStorageAdapter', () => {
  it('returns null when no key file is stored yet or JSON is invalid', async () => {
    const emptyDriver: GeminiKeyStorageDriver = {
      readJson: vi.fn().mockResolvedValue(null),
      writeJson: vi.fn(),
    };
    const corruptDriver: GeminiKeyStorageDriver = {
      readJson: vi.fn().mockResolvedValue('{not-json'),
      writeJson: vi.fn(),
    };

    expect(await new ExpoGeminiKeyStorageAdapter(emptyDriver).loadApiKey()).toBeNull();
    expect(await new ExpoGeminiKeyStorageAdapter(corruptDriver).loadApiKey()).toBeNull();
  });

  it('reads, trims, persists, and clears the stored API key cleanly', async () => {
    let serialized: string | null = JSON.stringify({ apiKey: '  AIzaSyStoredKey9999  ' });
    const driver: GeminiKeyStorageDriver = {
      readJson: vi.fn(async () => serialized),
      writeJson: vi.fn(async (next) => {
        serialized = next;
      }),
    };

    const adapter = new ExpoGeminiKeyStorageAdapter(driver);
    expect(await adapter.loadApiKey()).toBe('AIzaSyStoredKey9999');

    await adapter.saveApiKey('AIzaSyUpdatedKey1234');
    expect(await adapter.loadApiKey()).toBe('AIzaSyUpdatedKey1234');

    await adapter.saveApiKey(null);
    expect(await adapter.loadApiKey()).toBeNull();
  });
});
