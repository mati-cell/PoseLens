import { describe, expect, it, vi } from 'vitest';
import { CurateBurstUseCase } from '@application/useCases/CurateBurstUseCase';
import { InvalidBurstError } from '@domain/errors/DomainError';
import type { CuratedShotResult, ShotCandidate } from '@domain/models/ShotCandidate';
import type { PhotoCuratorPort } from '@domain/ports/PhotoCuratorPort';

function makeBurst(count: number): ShotCandidate[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `shot-${idx + 1}`,
    uri: `file:///burst/shot-${idx + 1}.jpg`,
    capturedAtEpochMs: 1_700_000_000_000 + idx * 200,
    width: 1080,
    height: 1920,
  }));
}

describe('CurateBurstUseCase', () => {
  it('validates burst, delegates curation, and groups results by category', async () => {
    const shots = makeBurst(3);
    const curatorOutput: CuratedShotResult[] = [
      { shotId: 'shot-1', category: 'DELETE', score: 25, rationale: 'Blurred.' },
      { shotId: 'shot-2', category: 'POST', score: 96, rationale: 'Sharp & balanced.' },
      { shotId: 'shot-3', category: 'KEEP', score: 80, rationale: 'Good backup.' },
    ];
    const curator: PhotoCuratorPort = {
      curateBurst: vi.fn().mockResolvedValue(curatorOutput),
    };

    const useCase = new CurateBurstUseCase(curator);
    const summary = await useCase.execute(shots);

    expect(curator.curateBurst).toHaveBeenCalledTimes(1);
    expect(summary.postShots.map((s) => s.shotId)).toEqual(['shot-2']);
    expect(summary.keepShots.map((s) => s.shotId)).toEqual(['shot-3']);
    expect(summary.deleteShots.map((s) => s.shotId)).toEqual(['shot-1']);
    expect(summary.results).toHaveLength(3);
  });

  it('rejects invalid bursts before invoking PhotoCuratorPort', async () => {
    const curator: PhotoCuratorPort = {
      curateBurst: vi.fn(),
    };
    const useCase = new CurateBurstUseCase(curator);

    await expect(useCase.execute(makeBurst(1))).rejects.toThrow(InvalidBurstError);
    expect(curator.curateBurst).not.toHaveBeenCalled();
  });
});
