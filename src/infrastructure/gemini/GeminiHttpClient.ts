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
  readonly apiKey: string;
  readonly model?: string;
  readonly fetchFn?: typeof fetch;
}

interface GeminiApiResponse {
  readonly candidates?: readonly {
    readonly content?: {
      readonly parts?: readonly { readonly text?: string }[];
    };
  }[];
}

export class GeminiHttpClient {
  private readonly apiKey: string;
  private readonly model: string;
  private readonly fetchFn: typeof fetch;

  constructor(options: GeminiClientOptions) {
    if (options.apiKey.trim().length === 0) {
      throw new InfrastructureError('MISSING_GEMINI_API_KEY', 'Gemini API key is required.');
    }
    this.apiKey = options.apiKey.trim();
    const rawModel = options.model?.trim() || DEFAULT_GEMINI_MODEL;
    this.model = rawModel.replace(/^models\//, '');
    this.fetchFn = options.fetchFn ?? fetch;
  }

  async generateJsonText(parts: readonly GeminiPart[]): Promise<string> {
    const endpoint = `${GEMINI_API_BASE_URL}/${encodeURIComponent(this.model)}:generateContent?key=${encodeURIComponent(this.apiKey)}`;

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
