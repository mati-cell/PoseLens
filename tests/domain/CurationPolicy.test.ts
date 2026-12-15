import { describe, expect, it } from 'vitest';
import { DomainError } from '@domain/errors/DomainError';
import type { CuratedShotResult, ShotCandidate } from '@domain/models/ShotCandidate';
import { CurationPolicy } from '@domain/validation/CurationPolicy';

function makeShots(count: number): ShotCandidate[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `shot-${idx + 1}`,
    uri: `file:///shot-${idx + 1}.jpg`,
    capturedAtEpochMs: 1_700_000_000_000 + idx * 100,
    width: 1080,
    height: 1920,
  }));
}

describe('CurationPolicy', () => {
  it('sorts curated results by category priority (POST -> KEEP -> DELETE) then score descending', () => {
    const shots = makeShots(3);
    const raw: CuratedShotResult[] = [
      { shotId: 'shot-1', category: 'DELETE', score: 30, rationale: 'Motion blur.' },
      { shotId: 'shot-2', category: 'KEEP', score: 82, rationale: 'Good framing.' },
      { shotId: 'shot-3', category: 'POST', score: 95, rationale: 'Best expression and focus.' },
    ];

    const normalized = CurationPolicy.normalizeResults(shots, raw);

    expect(normalized.map((item) => item.shotId)).toEqual(['shot-3', 'shot-2', 'shot-1']);
  });

  it('caps POST recommendations to at most 2 shots and demotes extras to KEEP', () => {
    const shots = makeShots(4);
    const raw: CuratedShotResult[] = [
      { shotId: 'shot-1', category: 'POST', score: 96, rationale: 'Crisp focus.' },
      { shotId: 'shot-2', category: 'POST', score: 91, rationale: 'Great lighting.' },
      { shotId: 'shot-3', category: 'POST', score: 88, rationale: 'Solid pose.' },
      { shotId: 'shot-4', category: 'DELETE', score: 40, rationale: 'Eyes closed.' },
    ];

    const normalized = CurationPolicy.normalizeResults(shots, raw);
    const postShots = normalized.filter((r) => r.category === 'POST');
    const demoted = normalized.find((r) => r.shotId === 'shot-3');

    expect(postShots).toHaveLength(2);
    expect(demoted?.category).toBe('KEEP');
  });

  it('rejects results that omit any shot from the input burst', () => {
    const shots = makeShots(3);
    const incomplete: CuratedShotResult[] = [
      { shotId: 'shot-1', category: 'POST', score: 92, rationale: 'Best.' },
      { shotId: 'shot-2', category: 'KEEP', score: 75, rationale: 'Good.' },
    ];

    expect(() => CurationPolicy.normalizeResults(shots, incomplete)).toThrow(DomainError);
  });

  it('rejects results referencing unknown shot ids', () => {
    const shots = makeShots(2);
    const mismatched: CuratedShotResult[] = [
      { shotId: 'shot-1', category: 'POST', score: 92, rationale: 'Best.' },
      { shotId: 'shot-999', category: 'KEEP', score: 75, rationale: 'Unknown.' },
    ];

    expect(() => CurationPolicy.normalizeResults(shots, mismatched)).toThrow(DomainError);
  });
});
