import { describe, expect, it } from 'vitest';
import { DomainError } from '@domain/errors/DomainError';
import { GeminiKeyPolicy } from '@domain/validation/GeminiKeyPolicy';

describe('GeminiKeyPolicy', () => {
  it('validates and trims user-entered Gemini API keys', () => {
    expect(GeminiKeyPolicy.validateUserApiKey('  AIzaSyTestKey1234567890  ')).toBe(
      'AIzaSyTestKey1234567890',
    );
    expect(() => GeminiKeyPolicy.validateUserApiKey('   ')).toThrow(DomainError);
    expect(() => GeminiKeyPolicy.validateUserApiKey('short')).toThrow(DomainError);
    expect(() => GeminiKeyPolicy.validateUserApiKey('AIzaSy with spaces 12345')).toThrow(
      DomainError,
    );
  });

  it('prefers persisted user key over build-time env key and falls back cleanly', () => {
    expect(GeminiKeyPolicy.resolveEffectiveApiKey('env-key-123456789', 'user-key-987654321')).toEqual({
      apiKey: 'user-key-987654321',
      source: 'USER',
    });

    expect(GeminiKeyPolicy.resolveEffectiveApiKey('env-key-123456789', null)).toEqual({
      apiKey: 'env-key-123456789',
      source: 'ENV',
    });

    expect(GeminiKeyPolicy.resolveEffectiveApiKey('   ', '   ')).toEqual({
      apiKey: '',
      source: 'NONE',
    });
  });

  it('masks API keys safely for status display without exposing full secrets', () => {
    expect(GeminiKeyPolicy.maskApiKey('')).toBeNull();
    expect(GeminiKeyPolicy.maskApiKey('AIzaSyAbCdEfGhIj1234')).toBe('AIza••••1234');
    expect(GeminiKeyPolicy.maskApiKey('shortkey')).toBe('••••••••');
  });

  it('builds status summaries accurately across NONE, ENV, and USER sources', () => {
    expect(GeminiKeyPolicy.buildStatus('', null)).toEqual({
      configured: false,
      source: 'NONE',
      maskedPreview: null,
    });

    expect(GeminiKeyPolicy.buildStatus('env-key-abcdefgh', null)).toEqual({
      configured: true,
      source: 'ENV',
      maskedPreview: 'env-••••efgh',
    });

    expect(GeminiKeyPolicy.buildStatus('', 'AIzaSyUserSecretKey99')).toEqual({
      configured: true,
      source: 'USER',
      maskedPreview: 'AIza••••ey99',
    });
  });
});
