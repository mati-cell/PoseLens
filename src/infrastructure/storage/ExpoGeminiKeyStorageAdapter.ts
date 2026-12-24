import type * as FileSystemModule from 'expo-file-system';
import { GeminiKeyPolicy, type GeminiKeyStoragePort } from '@domain/index';

const GEMINI_KEY_FILENAME = 'poselens-ai-key.json';

export interface GeminiKeyStorageDriver {
  readJson(): Promise<string | null>;
  writeJson(serialized: string): Promise<void>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export class ExpoGeminiKeyStorageAdapter implements GeminiKeyStoragePort {
  constructor(private readonly driver: GeminiKeyStorageDriver) {}

  async loadApiKey(): Promise<string | null> {
    const raw = await this.driver.readJson();
    if (!raw || raw.trim().length === 0) {
      return null;
    }

    try {
      const parsed: unknown = JSON.parse(raw);
      if (!isRecord(parsed)) {
        return null;
      }

      const clean = GeminiKeyPolicy.sanitizeApiKey(
        typeof parsed['apiKey'] === 'string' ? parsed['apiKey'] : null,
      );
      return clean.length > 0 ? clean : null;
    } catch {
      return null;
    }
  }

  async saveApiKey(apiKey: string | null): Promise<void> {
    const clean = GeminiKeyPolicy.sanitizeApiKey(apiKey);
    await this.driver.writeJson(
      JSON.stringify({ apiKey: clean.length > 0 ? clean : null }),
    );
  }
}

export function createExpoGeminiKeyStorageDriver(): GeminiKeyStorageDriver {
  const FileSystem = require('expo-file-system') as typeof FileSystemModule;
  const keyFile = new FileSystem.File(FileSystem.Paths.document, GEMINI_KEY_FILENAME);

  return {
    readJson: async () => {
      if (!keyFile.exists) {
        return null;
      }
      return keyFile.text();
    },
    writeJson: async (serialized) => {
      keyFile.write(serialized);
    },
  };
}
