import { describe, expect, it } from 'vitest';
import type { CuratedShotResult } from '@domain/models/ShotCandidate';
import { CurationStats } from '@domain/validation/CurationStats';

describe('CurationStats', () => {
  it('computes average score, top shot, and usable shot count', () => {
    const results: CuratedShotResult[] = [
      { shotId: 'shot-1', category: 'POST', score: 95, rationale: 'Crisp focus.' },
      { shotId: 'shot-2', category: 'KEEP', score: 80, rationale: 'Good framing.' },
      { shotId: 'shot-3', category: 'DELETE', score: 35, rationale: 'Motion blur.' },
    ];

    const stats = CurationStats.summarize(results);

    expect(stats.totalCount).toBe(3);
    expect(stats.averageScore).toBe(70);
    expect(stats.usableCount).toBe(2);
    expect(stats.topShotId).toBe('shot-1');
  });

  it('returns zeroed metrics for an empty result list', () => {
    const stats = CurationStats.summarize([]);

    expect(stats).toEqual({
      totalCount: 0,
      averageScore: 0,
      usableCount: 0,
      topShotId: null,
    });
  });
});
