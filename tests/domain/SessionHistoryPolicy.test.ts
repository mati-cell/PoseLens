import { describe, expect, it } from 'vitest';
import type { CurationSessionRecord } from '@domain/models/CurationSessionRecord';
import type { CuratedShotResult } from '@domain/models/ShotCandidate';
import {
  MAX_SESSION_HISTORY,
  SessionHistoryPolicy,
} from '@domain/validation/SessionHistoryPolicy';

describe('SessionHistoryPolicy', () => {
  it('creates a CurationSessionRecord summarizing POST, KEEP, DELETE, and average score', () => {
    const results: CuratedShotResult[] = [
      { shotId: 'toma-1', category: 'POST', score: 96, rationale: 'Óptima.' },
      { shotId: 'toma-2', category: 'KEEP', score: 80, rationale: 'Buena.' },
      { shotId: 'toma-3', category: 'DELETE', score: 34, rationale: 'Movida.' },
    ];

    const record = SessionHistoryPolicy.createRecord('sess-1', 1_700_000_000_000, results);

    expect(record).toEqual({
      id: 'sess-1',
      createdAtEpochMs: 1_700_000_000_000,
      totalShots: 3,
      postCount: 1,
      keepCount: 1,
      deleteCount: 1,
      averageScore: 70,
      topShotId: 'toma-1',
    });
  });

  it('prepends newest session and caps list at MAX_SESSION_HISTORY', () => {
    const existing: CurationSessionRecord[] = Array.from(
      { length: MAX_SESSION_HISTORY },
      (_, idx) => ({
        id: `old-${idx}`,
        createdAtEpochMs: 1_700_000_000_000 - idx * 1000,
        totalShots: 4,
        postCount: 1,
        keepCount: 2,
        deleteCount: 1,
        averageScore: 75,
        topShotId: 'toma-1',
      }),
    );

    const newest: CurationSessionRecord = {
      id: 'new-session',
      createdAtEpochMs: 1_700_000_500_000,
      totalShots: 2,
      postCount: 1,
      keepCount: 1,
      deleteCount: 0,
      averageScore: 90,
      topShotId: 'toma-2',
    };

    const updated = SessionHistoryPolicy.appendAndCap(existing, newest);

    expect(updated).toHaveLength(MAX_SESSION_HISTORY);
    expect(updated[0]?.id).toBe('new-session');
    expect(updated.some((r) => r.id === `old-${MAX_SESSION_HISTORY - 1}`)).toBe(false);
  });
});
