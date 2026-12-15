import type { CuratedShotResult, ShotCandidate } from '@domain/models/ShotCandidate';

export interface PhotoCuratorPort {
  curateBurst(shots: readonly ShotCandidate[]): Promise<readonly CuratedShotResult[]>;
}
