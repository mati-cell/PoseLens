import { describe, expect, it } from 'vitest';
import type { CuratedShotResult } from '@domain/models/ShotCandidate';
import { ShotComparisonPolicy } from '@domain/validation/ShotComparisonPolicy';

describe('ShotComparisonPolicy', () => {
  it('selects the top two POST shots when two POST candidates exist', () => {
    const results: CuratedShotResult[] = [
      { shotId: 'toma-1', category: 'KEEP', score: 85, rationale: 'Buen encuadre.' },
      { shotId: 'toma-2', category: 'POST', score: 91, rationale: 'Luz equilibrada.' },
      { shotId: 'toma-3', category: 'POST', score: 97, rationale: 'Expresión natural y nitidez.' },
      { shotId: 'toma-4', category: 'DELETE', score: 40, rationale: 'Desenfoque.' },
    ];

    const pair = ShotComparisonPolicy.selectTopPair(results);

    expect(pair).not.toBeNull();
    expect(pair?.primary.shotId).toBe('toma-3');
    expect(pair?.secondary.shotId).toBe('toma-2');
    expect(pair?.scoreDelta).toBe(6);
  });

  it('pairs a single POST shot with the highest-scoring KEEP shot', () => {
    const results: CuratedShotResult[] = [
      { shotId: 'toma-1', category: 'POST', score: 94, rationale: 'Óptima.' },
      { shotId: 'toma-2', category: 'KEEP', score: 78, rationale: 'Alternativa válida.' },
      { shotId: 'toma-3', category: 'KEEP', score: 84, rationale: 'Segunda mejor.' },
    ];

    const pair = ShotComparisonPolicy.selectTopPair(results);

    expect(pair?.primary.shotId).toBe('toma-1');
    expect(pair?.secondary.shotId).toBe('toma-3');
    expect(pair?.scoreDelta).toBe(10);
  });

  it('returns null when fewer than two usable (POST or KEEP) shots exist', () => {
    const onlyOneUsable: CuratedShotResult[] = [
      { shotId: 'toma-1', category: 'POST', score: 92, rationale: 'Óptima.' },
      { shotId: 'toma-2', category: 'DELETE', score: 30, rationale: 'Ojos cerrados.' },
    ];

    expect(ShotComparisonPolicy.selectTopPair(onlyOneUsable)).toBeNull();
    expect(ShotComparisonPolicy.selectTopPair([])).toBeNull();
  });
});
