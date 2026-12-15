import type { CuratedShotResult } from '@domain/models/ShotCandidate';

export interface ShotComparisonPair {
  readonly primary: CuratedShotResult;
  readonly secondary: CuratedShotResult;
  readonly scoreDelta: number;
}

export const ShotComparisonPolicy = {
  selectTopPair(results: readonly CuratedShotResult[]): ShotComparisonPair | null {
    const usable = results.filter((item) => item.category !== 'DELETE');
    if (usable.length < 2) {
      return null;
    }

    const sorted = [...usable].sort((a, b) => {
      if (a.category !== b.category) {
        return a.category === 'POST' ? -1 : 1;
      }
      return b.score - a.score;
    });

    const primary = sorted[0];
    const secondary = sorted[1];
    if (!primary || !secondary) {
      return null;
    }

    return {
      primary,
      secondary,
      scoreDelta: Math.max(0, primary.score - secondary.score),
    };
  },
};
