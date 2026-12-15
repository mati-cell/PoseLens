export interface CurationSessionRecord {
  readonly id: string;
  readonly createdAtEpochMs: number;
  readonly totalShots: number;
  readonly postCount: number;
  readonly keepCount: number;
  readonly deleteCount: number;
  readonly averageScore: number;
  readonly topShotId: string | null;
}
