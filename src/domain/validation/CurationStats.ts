import type { CuratedShotResult } from '@domain/models/ShotCandidate';

export interface BurstCurationMetrics {
  readonly totalCount: number;
  readonly averageScore: number;
  readonly usableCount: number;
  readonly topShotId: string | null;
}

export const CurationStats = {
  summarize(results: readonly CuratedShotResult[]): BurstCurationMetrics {
    if (results.length === 0) {
      return {
        totalCount: 0,
        averageScore: 0,
        usableCount: 0,
        topShotId: null,
      };
    }

    let scoreSum = 0;
    let usableCount = 0;
    let topShot: CuratedShotResult | null = null;

    for (const item of results) {
      scoreSum += item.score;
      if (item.category === 'POST' || item.category === 'KEEP') {
        usableCount += 1;
      }
      if (!topShot || item.score > topShot.score) {
        topShot = item;
      }
    }

    return {
      totalCount: results.length,
      averageScore: Math.round(scoreSum / results.length),
      usableCount,
      topShotId: topShot?.shotId ?? null,
    };
  },
};
