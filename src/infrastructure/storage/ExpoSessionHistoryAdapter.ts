import type * as FileSystemModule from 'expo-file-system';
import {
  type CurationSessionRecord,
  type SessionHistoryPort,
  SessionHistoryPolicy,
} from '@domain/index';

const HISTORY_FILENAME = 'poselens-history.json';

export interface SessionHistoryStorageDriver {
  readJson(): Promise<string | null>;
  writeJson(serialized: string): Promise<void>;
}

export class ExpoSessionHistoryAdapter implements SessionHistoryPort {
  constructor(private readonly driver: SessionHistoryStorageDriver) {}

  async list(): Promise<readonly CurationSessionRecord[]> {
    const raw = await this.driver.readJson();
    if (!raw || raw.trim().length === 0) {
      return [];
    }

    try {
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed.filter(
        (item): item is CurationSessionRecord =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as CurationSessionRecord).id === 'string' &&
          typeof (item as CurationSessionRecord).totalShots === 'number',
      );
    } catch {
      return [];
    }
  }

  async append(record: CurationSessionRecord): Promise<readonly CurationSessionRecord[]> {
    const current = await this.list();
    const updated = SessionHistoryPolicy.appendAndCap(current, record);
    await this.driver.writeJson(JSON.stringify(updated));
    return updated;
  }

  async clear(): Promise<void> {
    await this.driver.writeJson('[]');
  }
}

export function createExpoSessionHistoryStorageDriver(): SessionHistoryStorageDriver {
  const FileSystem = require('expo-file-system') as typeof FileSystemModule;
  const historyFile = new FileSystem.File(FileSystem.Paths.document, HISTORY_FILENAME);

  return {
    readJson: async () => {
      if (!historyFile.exists) {
        return null;
      }
      return historyFile.text();
    },
    writeJson: async (serialized) => {
      historyFile.write(serialized);
    },
  };
}
