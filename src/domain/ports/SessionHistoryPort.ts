import type { CurationSessionRecord } from '@domain/models/CurationSessionRecord';

export interface SessionHistoryPort {
  list(): Promise<readonly CurationSessionRecord[]>;
  append(record: CurationSessionRecord): Promise<readonly CurationSessionRecord[]>;
  clear(): Promise<void>;
}
