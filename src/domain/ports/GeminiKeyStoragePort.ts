export interface GeminiKeyStoragePort {
  loadApiKey(): Promise<string | null>;
  saveApiKey(apiKey: string | null): Promise<void>;
}
