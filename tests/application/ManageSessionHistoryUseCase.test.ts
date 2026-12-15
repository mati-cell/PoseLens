import { describe, expect, it, vi } from 'vitest';
import { ManageSessionHistoryUseCase } from '@application/useCases/ManageSessionHistoryUseCase';
import type { CurationSessionRecord } from '@domain/models/CurationSessionRecord';
import type { CuratedShotResult } from '@domain/models/ShotCandidate';
import type { SessionHistoryPort } from '@domain/ports/SessionHistoryPort';

describe('ManageSessionHistoryUseCase', () => {
  it('records a non-empty curation session and returns updated history', async () => {
    const stored: CurationSessionRecord[] = [];
    const port: SessionHistoryPort = {
      list: vi.fn().mockResolvedValue(stored),
      append: vi.fn().mockImplementation(async (record: CurationSessionRecord) => [record]),
      clear: vi.fn().mockResolvedValue(undefined),
    };

    const useCase = new ManageSessionHistoryUseCase(port, () => 1_700_000_000_000);
    const results: CuratedShotResult[] = [
      { shotId: 'toma-1', category: 'POST', score: 92, rationale: 'Excelente.' },
      { shotId: 'toma-2', category: 'KEEP', score: 80, rationale: 'Buena.' },
    ];

    const history = await useCase.recordSession(results);

    expect(port.append).toHaveBeenCalledTimes(1);
    expect(history).toHaveLength(1);
    expect(history[0]?.postCount).toBe(1);
    expect(history[0]?.averageScore).toBe(86);
  });

  it('skips recording when results array is empty', async () => {
    const port: SessionHistoryPort = {
      list: vi.fn().mockResolvedValue([]),
      append: vi.fn(),
      clear: vi.fn(),
    };

    const useCase = new ManageSessionHistoryUseCase(port);
    const history = await useCase.recordSession([]);

    expect(port.append).not.toHaveBeenCalled();
    expect(history).toEqual([]);
  });

  it('clears history via SessionHistoryPort', async () => {
    const port: SessionHistoryPort = {
      list: vi.fn(),
      append: vi.fn(),
      clear: vi.fn().mockResolvedValue(undefined),
    };

    const useCase = new ManageSessionHistoryUseCase(port);
    await useCase.clearHistory();

    expect(port.clear).toHaveBeenCalledTimes(1);
  });
});
