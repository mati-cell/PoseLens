import { describe, expect, it, vi } from 'vitest';
import { ManageGeminiKeyUseCase } from '@application/useCases/ManageGeminiKeyUseCase';
import { DomainError } from '@domain/errors/DomainError';
import type { GeminiKeyStoragePort } from '@domain/ports/GeminiKeyStoragePort';

describe('ManageGeminiKeyUseCase', () => {
  it('initializes with NONE when neither build env nor persisted key exists', async () => {
    const port: GeminiKeyStoragePort = {
      loadApiKey: vi.fn().mockResolvedValue(null),
      saveApiKey: vi.fn().mockResolvedValue(undefined),
    };

    const useCase = new ManageGeminiKeyUseCase(port, '');
    const status = await useCase.initialize();

    expect(status).toEqual({
      configured: false,
      source: 'NONE',
      maskedPreview: null,
    });
    expect(await useCase.resolveApiKey()).toBe('');
  });

  it('saves a valid user key, overrides empty build env, and clears cleanly', async () => {
    let storedKey: string | null = null;
    const port: GeminiKeyStoragePort = {
      loadApiKey: vi.fn(async () => storedKey),
      saveApiKey: vi.fn(async (next) => {
        storedKey = next;
      }),
    };

    const useCase = new ManageGeminiKeyUseCase(port, 'env-fallback-key-123');
    expect((await useCase.initialize()).source).toBe('ENV');

    const updated = await useCase.saveUserApiKey('  AIzaSyCustomPhoneKey7788  ');
    expect(updated).toEqual({
      configured: true,
      source: 'USER',
      maskedPreview: 'AIza••••7788',
    });
    expect(await useCase.resolveApiKey()).toBe('AIzaSyCustomPhoneKey7788');

    const afterClear = await useCase.clearUserApiKey();
    expect(afterClear).toEqual({
      configured: true,
      source: 'ENV',
      maskedPreview: 'env-••••-123',
    });
    expect(await useCase.resolveApiKey()).toBe('env-fallback-key-123');
  });

  it('rejects invalid keys before touching storage', async () => {
    const port: GeminiKeyStoragePort = {
      loadApiKey: vi.fn().mockResolvedValue(null),
      saveApiKey: vi.fn(),
    };

    const useCase = new ManageGeminiKeyUseCase(port, '');
    await expect(useCase.saveUserApiKey('   ')).rejects.toThrow(DomainError);
    expect(port.saveApiKey).not.toHaveBeenCalled();
  });
});
