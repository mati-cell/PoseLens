import { InfrastructureError } from '@infrastructure/errors/InfrastructureError';

export const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';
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
    this.model = options.model?.trim() || DEFAULT_GEMINI_MODEL;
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
      throw new InfrastructureError(
        'GEMINI_HTTP_ERROR',
        `Gemini API responded with HTTP ${response.status} (${response.statusText}).`,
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
