import { DomainError } from '@domain/errors/DomainError';
import type { CuratedShotCategory } from '@domain/models/CuratedShotCategory';
import type { CuratedShotResult, ShotCandidate } from '@domain/models/ShotCandidate';

export const MAX_POST_PICKS = 2;

const CATEGORY_PRIORITY: Record<CuratedShotCategory, number> = {
  POST: 0,
  KEEP: 1,
  DELETE: 2,
};

export const CurationPolicy = {
  normalizeResults(
    shots: readonly ShotCandidate[],
    rawResults: readonly CuratedShotResult[],
  ): readonly CuratedShotResult[] {
    const expectedIds = new Set(shots.map((shot) => shot.id));
    const seenIds = new Set<string>();

    for (const result of rawResults) {
      if (!expectedIds.has(result.shotId)) {
        throw new DomainError(
          'UNKNOWN_CURATED_SHOT',
          `Curation result references unknown shot id "${result.shotId}".`,
        );
      }
      if (seenIds.has(result.shotId)) {
        throw new DomainError(
          'DUPLICATE_CURATED_SHOT',
          `Duplicate curation result for shot id "${result.shotId}".`,
        );
      }
      seenIds.add(result.shotId);
    }

    if (seenIds.size !== expectedIds.size) {
      throw new DomainError(
        'INCOMPLETE_CURATION_RESULTS',
        `Expected curation results for ${expectedIds.size} shots, received ${seenIds.size}.`,
      );
    }

    const sorted = [...rawResults].sort((a, b) => {
      const categoryDiff = CATEGORY_PRIORITY[a.category] - CATEGORY_PRIORITY[b.category];
      if (categoryDiff !== 0) {
        return categoryDiff;
      }
      return b.score - a.score;
    });

    let postCount = 0;
    const enforced = sorted.map((result) => {
      if (result.category !== 'POST') {
        return result;
      }
      postCount += 1;
      if (postCount <= MAX_POST_PICKS) {
        return result;
      }
      return {
        ...result,
        category: 'KEEP' as const,
      };
    });

    return Object.freeze(enforced);
  },
};
