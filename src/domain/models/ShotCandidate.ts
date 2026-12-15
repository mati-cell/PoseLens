import type { CuratedShotCategory } from './CuratedShotCategory';

export interface ShotCandidate {
  readonly id: string;
  readonly uri: string;
  readonly capturedAtEpochMs: number;
  readonly width: number;
  readonly height: number;
}

export interface CuratedShotResult {
  readonly shotId: string;
  readonly category: CuratedShotCategory;
  readonly score: number;
  readonly rationale: string;
}
