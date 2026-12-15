import type { CurationSessionRecord } from '@domain/models/CurationSessionRecord';
import type { CuratedShotResult } from '@domain/models/ShotCandidate';
import type { SessionHistoryPort } from '@domain/ports/SessionHistoryPort';
import { SessionHistoryPolicy } from '@domain/validation/SessionHistoryPolicy';

export class ManageSessionHistoryUseCase {
  constructor(
    private readonly historyPort: SessionHistoryPort,
    private readonly nowFn: () => number = Date.now,
  ) {}

  async loadHistory(): Promise<readonly CurationSessionRecord[]> {
    return this.historyPort.list();
  }

  async recordSession(
    results: readonly CuratedShotResult[],
  ): Promise<readonly CurationSessionRecord[]> {
    if (results.length === 0) {
      return this.historyPort.list();
    }

    const now = this.nowFn();
    const record = SessionHistoryPolicy.createRecord(`sesion-${now}`, now, results);
    return this.historyPort.append(record);
  }

  async clearHistory(): Promise<void> {
    await this.historyPort.clear();
  }
}
