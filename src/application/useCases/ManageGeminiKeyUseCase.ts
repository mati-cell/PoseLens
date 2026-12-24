import type { GeminiKeyStoragePort } from '@domain/ports/GeminiKeyStoragePort';
import { GeminiKeyPolicy, type GeminiKeyStatus } from '@domain/validation/GeminiKeyPolicy';

export class ManageGeminiKeyUseCase {
  private readonly envKey: string;
  private cachedUserKey: string | null = null;
  private hasLoadedStorage = false;

  constructor(
    private readonly storagePort: GeminiKeyStoragePort,
    envApiKey: string | undefined = '',
  ) {
    this.envKey = GeminiKeyPolicy.sanitizeApiKey(envApiKey);
  }

  async initialize(): Promise<GeminiKeyStatus> {
    const stored = await this.storagePort.loadApiKey();
    const sanitized = GeminiKeyPolicy.sanitizeApiKey(stored);
    this.cachedUserKey = sanitized.length > 0 ? sanitized : null;
    this.hasLoadedStorage = true;
    return this.getStatus();
  }

  getStatus(): GeminiKeyStatus {
    return GeminiKeyPolicy.buildStatus(this.envKey, this.cachedUserKey);
  }

  async resolveApiKey(): Promise<string> {
    if (!this.hasLoadedStorage) {
      await this.initialize();
    }
    return GeminiKeyPolicy.resolveEffectiveApiKey(this.envKey, this.cachedUserKey).apiKey;
  }

  async saveUserApiKey(rawInput: string): Promise<GeminiKeyStatus> {
    const validKey = GeminiKeyPolicy.validateUserApiKey(rawInput);
    await this.storagePort.saveApiKey(validKey);
    this.cachedUserKey = validKey;
    this.hasLoadedStorage = true;
    return this.getStatus();
  }

  async clearUserApiKey(): Promise<GeminiKeyStatus> {
    await this.storagePort.saveApiKey(null);
    this.cachedUserKey = null;
    this.hasLoadedStorage = true;
    return this.getStatus();
  }
}
