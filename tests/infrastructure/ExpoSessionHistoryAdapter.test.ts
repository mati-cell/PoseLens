import { describe, expect, it, vi } from 'vitest';
import type { CurationSessionRecord } from '@domain/models/CurationSessionRecord';
import {
  ExpoSessionHistoryAdapter,
  type SessionHistoryStorageDriver,
} from '@infrastructure/storage/ExpoSessionHistoryAdapter';

describe('ExpoSessionHistoryAdapter', () => {
  it('returns an empty list when no history file exists', async () => {
    const driver: SessionHistoryStorageDriver = {
      readJson: vi.fn().mockResolvedValue(null),
      writeJson: vi.fn(),
    };

    const adapter = new ExpoSessionHistoryAdapter(driver);
    expect(await adapter.list()).toEqual([]);
  });

  it('appends a record and persists updated JSON array', async () => {
    let saved = '[]';
    const driver: SessionHistoryStorageDriver = {
      readJson: vi.fn().mockImplementation(async () => saved),
      writeJson: vi.fn().mockImplementation(async (json: string) => {
        saved = json;
      }),
    };

    const adapter = new ExpoSessionHistoryAdapter(driver);
    const record: CurationSessionRecord = {
      id: 'sess-1',
      createdAtEpochMs: 1_700_000_000_000,
      totalShots: 4,
      postCount: 1,
      keepCount: 2,
      deleteCount: 1,
      averageScore: 78,
      topShotId: 'toma-1',
    };

    const updated = await adapter.append(record);

    expect(updated).toHaveLength(1);
    expect(driver.writeJson).toHaveBeenCalledTimes(1);
    expect(await adapter.list()).toEqual([record]);
  });

  it('clears persisted history cleanly', async () => {
    const driver: SessionHistoryStorageDriver = {
      readJson: vi.fn(),
      writeJson: vi.fn().mockResolvedValue(undefined),
    };

    const adapter = new ExpoSessionHistoryAdapter(driver);
    await adapter.clear();

    expect(driver.writeJson).toHaveBeenCalledWith('[]');
  });
});
