import type { CuratedShotResult, ShotCandidate } from '@domain/models/ShotCandidate';
import type { PhotoCuratorPort } from '@domain/ports/PhotoCuratorPort';
import { BurstValidator } from '@domain/validation/BurstValidator';
import { CurationPolicy } from '@domain/validation/CurationPolicy';

export interface CurateBurstSummary {
  readonly results: readonly CuratedShotResult[];
  readonly postShots: readonly CuratedShotResult[];
  readonly keepShots: readonly CuratedShotResult[];
  readonly deleteShots: readonly CuratedShotResult[];
}

export class CurateBurstUseCase {
  constructor(private readonly photoCurator: PhotoCuratorPort) {}

  async execute(shots: readonly ShotCandidate[]): Promise<CurateBurstSummary> {
    const validatedShots = BurstValidator.validate(shots);
    const rawResults = await this.photoCurator.curateBurst(validatedShots);
    const normalized = CurationPolicy.normalizeResults(validatedShots, rawResults);

    return {
      results: normalized,
      postShots: normalized.filter((item) => item.category === 'POST'),
      keepShots: normalized.filter((item) => item.category === 'KEEP'),
      deleteShots: normalized.filter((item) => item.category === 'DELETE'),
    };
  }
}
