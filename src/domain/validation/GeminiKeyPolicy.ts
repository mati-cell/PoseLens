import { DomainError } from '@domain/errors/DomainError';

export type GeminiKeySource = 'NONE' | 'ENV' | 'USER';

export interface GeminiKeyStatus {
  readonly configured: boolean;
  readonly source: GeminiKeySource;
  readonly maskedPreview: string | null;
}

export const MIN_GEMINI_API_KEY_LENGTH = 12;

export const GeminiKeyPolicy = {
  sanitizeApiKey(raw: string | null | undefined): string {
    if (typeof raw !== 'string') {
      return '';
    }
    return raw.trim();
  },

  validateUserApiKey(raw: string): string {
    const trimmed = GeminiKeyPolicy.sanitizeApiKey(raw);
    if (trimmed.length < MIN_GEMINI_API_KEY_LENGTH || /\s/.test(trimmed)) {
      throw new DomainError(
        'INVALID_GEMINI_API_KEY',
        'Ingresa una clave válida de Google Gemini (sin espacios y de al menos 12 caracteres).',
      );
    }
    return trimmed;
  },

  resolveEffectiveApiKey(
    envKey: string | null | undefined,
    userKey: string | null | undefined,
  ): { readonly apiKey: string; readonly source: GeminiKeySource } {
    const cleanUserKey = GeminiKeyPolicy.sanitizeApiKey(userKey);
    if (cleanUserKey.length > 0) {
      return { apiKey: cleanUserKey, source: 'USER' };
    }

    const cleanEnvKey = GeminiKeyPolicy.sanitizeApiKey(envKey);
    if (cleanEnvKey.length > 0) {
      return { apiKey: cleanEnvKey, source: 'ENV' };
    }

    return { apiKey: '', source: 'NONE' };
  },

  maskApiKey(raw: string): string | null {
    const clean = GeminiKeyPolicy.sanitizeApiKey(raw);
    if (clean.length === 0) {
      return null;
    }
    if (clean.length < 10) {
      return '••••••••';
    }
    return `${clean.slice(0, 4)}••••${clean.slice(-4)}`;
  },

  buildStatus(
    envKey: string | null | undefined,
    userKey: string | null | undefined,
  ): GeminiKeyStatus {
    const resolved = GeminiKeyPolicy.resolveEffectiveApiKey(envKey, userKey);
    return Object.freeze({
      configured: resolved.source !== 'NONE',
      source: resolved.source,
      maskedPreview: GeminiKeyPolicy.maskApiKey(resolved.apiKey),
    });
  },
} as const;
