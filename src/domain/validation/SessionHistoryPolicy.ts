import type { CurationSessionRecord } from '@domain/models/CurationSessionRecord';
import type { CuratedShotResult } from '@domain/models/ShotCandidate';
import { CurationStats } from '@domain/validation/CurationStats';

export const MAX_SESSION_HISTORY = 15;

export const SessionHistoryPolicy = {
  createRecord(
    id: string,
    createdAtEpochMs: number,
    results: readonly CuratedShotResult[],
  ): CurationSessionRecord {
    const stats = CurationStats.summarize(results);
    const postCount = results.filter((item) => item.category === 'POST').length;
    const keepCount = results.filter((item) => item.category === 'KEEP').length;
    const deleteCount = results.filter((item) => item.category === 'DELETE').length;

    return {
      id,
      createdAtEpochMs,
      totalShots: stats.totalCount,
      postCount,
      keepCount,
      deleteCount,
      averageScore: stats.averageScore,
      topShotId: stats.topShotId,
    };
  },

  appendAndCap(
    existing: readonly CurationSessionRecord[],
    next: CurationSessionRecord,
  ): readonly CurationSessionRecord[] {
    const deduplicated = existing.filter((item) => item.id !== next.id);
    return Object.freeze([next, ...deduplicated].slice(0, MAX_SESSION_HISTORY));
  },
};
