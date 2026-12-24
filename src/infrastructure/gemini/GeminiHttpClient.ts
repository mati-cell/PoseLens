import { InfrastructureError } from '@infrastructure/errors/InfrastructureError';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_API_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

export interface GeminiPart {
  readonly text?: string;
  readonly inlineData?: {
    readonly mimeType: string;
    readonly data: string;
  };
}

export interface GeminiClientOptions {
  readonly apiKey?: string | undefined;
  readonly resolveApiKey?:
    | (() => string | null | undefined | Promise<string | null | undefined>)
    | undefined;
  readonly model?: string | undefined;
  readonly fetchFn?: typeof fetch | undefined;
}

interface GeminiApiResponse {
  readonly candidates?: readonly {
    readonly content?: {
      readonly parts?: readonly { readonly text?: string }[];
    };
  }[];
}

export class GeminiHttpClient {
  private readonly staticApiKey: string;
  private readonly resolveApiKeyFn:
    | (() => string | null | undefined | Promise<string | null | undefined>)
    | undefined;
  private readonly model: string;
  private readonly fetchFn: typeof fetch;

  constructor(options: GeminiClientOptions) {
    const cleanStaticKey = options.apiKey?.trim() ?? '';
    if (options.resolveApiKey === undefined && cleanStaticKey.length === 0) {
      throw new InfrastructureError('MISSING_GEMINI_API_KEY', 'Gemini API key is required.');
    }
    this.staticApiKey = cleanStaticKey;
    this.resolveApiKeyFn = options.resolveApiKey;
    const rawModel = options.model?.trim() || DEFAULT_GEMINI_MODEL;
    this.model = rawModel.replace(/^models\//, '');
    this.fetchFn = options.fetchFn ?? fetch;
  }

  private async getActiveApiKey(): Promise<string> {
    const raw = this.resolveApiKeyFn ? await this.resolveApiKeyFn() : this.staticApiKey;
    const clean = typeof raw === 'string' ? raw.trim() : '';
    if (clean.length === 0) {
      throw new InfrastructureError(
        'MISSING_GEMINI_API_KEY',
        'Configura tu clave de Google Gemini para usar esta función.',
      );
    }
    return clean;
  }

  async generateJsonText(parts: readonly GeminiPart[]): Promise<string> {
    const activeApiKey = await this.getActiveApiKey();
    const endpoint = `${GEMINI_API_BASE_URL}/${encodeURIComponent(this.model)}:generateContent?key=${encodeURIComponent(activeApiKey)}`;

    let response: Response;
    try {
      response = await this.fetchFn(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2,
          },
        }),
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Unknown network error';
      throw new InfrastructureError('GEMINI_NETWORK_ERROR', `Failed to reach Gemini API: ${reason}`);
    }

    if (!response.ok) {
      let detail = response.statusText;
      if (typeof response.text === 'function') {
        try {
          const errorBody = await response.text();
          const parsedError = JSON.parse(errorBody) as { error?: { message?: string } };
          if (parsedError.error?.message) {
            detail = parsedError.error.message;
          }
        } catch {
          // Keep statusText fallback if error body is unavailable or non-JSON.
        }
      }
      throw new InfrastructureError(
        'GEMINI_HTTP_ERROR',
        `Gemini API HTTP ${response.status}: ${detail}`,
      );
    }

    const payload = (await response.json()) as GeminiApiResponse;
    const text = payload.candidates?.[0]?.content?.parts?.[0]?.text;

    if (typeof text !== 'string' || text.trim().length === 0) {
      throw new InfrastructureError(
        'GEMINI_EMPTY_RESPONSE',
        'Gemini API returned no text candidate.',
      );
    }

    return text;
  }
}
