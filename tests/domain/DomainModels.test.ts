import { describe, expect, it } from 'vitest';
import type { CoachingFeedback } from '@domain/models/CoachingFeedback';
import { CURATED_SHOT_CATEGORIES, type CuratedShotCategory } from '@domain/models/CuratedShotCategory';
import type { PoseGuide } from '@domain/models/PoseGuide';
import type { CuratedShotResult } from '@domain/models/ShotCandidate';
import { DEFAULT_STUDIO_PREFERENCES } from '@domain/models/StudioPreferences';

describe('Domain Models', () => {
  it('defines the three canonical curated shot categories', () => {
    const expected: readonly CuratedShotCategory[] = ['POST', 'KEEP', 'DELETE'];

    expect(CURATED_SHOT_CATEGORIES).toEqual(expected);
  });

  it('supports constructing a PoseGuide with subjectCue and photographerCue', () => {
    const guide: PoseGuide = {
      id: 'standing_pockets_stride',
      title: 'Bolsillos + paso',
      category: 'STANDING',
      subjectGender: 'MALE',
      overlayKey: 'standing_pockets_stride',
      subjectCue: 'Una mano en el bolsillo del pantalón, la otra suelta, un pie adelante y torso en 3/4.',
      photographerCue: 'Tomar desde la altura de la cintura/pecho, dejando aire arriba.',
    };

    expect(guide.category).toBe('STANDING');
    expect(guide.overlayKey).toBe('standing_pockets_stride');
  });

  it('supports constructing CoachingFeedback and CuratedShotResult', () => {
    const feedback: CoachingFeedback = {
      instruction: 'Lower your chin slightly and turn 10 degrees left.',
      urgency: 'ADJUST',
      confidenceScore: 0.91,
      issuedAtEpochMs: 1_700_000_000_000,
    };

    const curated: CuratedShotResult = {
      shotId: 'shot-1',
      category: 'POST',
      score: 94,
      rationale: 'Sharp eye focus, balanced soft-light exposure, and natural smile.',
    };

    expect(feedback.urgency).toBe('ADJUST');
    expect(curated.category).toBe('POST');
  });

  it('defaults showCompositionGrid and intervalometer values safely in DEFAULT_STUDIO_PREFERENCES', () => {
    expect(DEFAULT_STUDIO_PREFERENCES.showCompositionGrid).toBe(false);
    expect(DEFAULT_STUDIO_PREFERENCES.timerSeconds).toBe(0);
    expect(DEFAULT_STUDIO_PREFERENCES.intervalShotCount).toBe(1);
    expect(DEFAULT_STUDIO_PREFERENCES.intervalSeconds).toBe(3);
  });
});
