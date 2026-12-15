import { describe, expect, it } from 'vitest';
import type { CoachingFeedback } from '@domain/models/CoachingFeedback';
import { CURATED_SHOT_CATEGORIES, type CuratedShotCategory } from '@domain/models/CuratedShotCategory';
import type { PoseGuide } from '@domain/models/PoseGuide';
import type { CuratedShotResult } from '@domain/models/ShotCandidate';

describe('Domain Models', () => {
  it('defines the three canonical curated shot categories', () => {
    const expected: readonly CuratedShotCategory[] = ['POST', 'KEEP', 'DELETE'];

    expect(CURATED_SHOT_CATEGORIES).toEqual(expected);
  });

  it('supports constructing a PoseGuide with normalized landmarks', () => {
    const guide: PoseGuide = {
      id: 'portrait-rule-of-thirds',
      title: 'Portrait Rule of Thirds',
      category: 'PORTRAIT',
      subjectGender: 'MALE',
      overlayKey: 'portrait_classic',
      framingHint: 'Align eyes along the upper third line and tilt chin slightly down.',
      landmarks: [
        { x: 0.5, y: 0.33, label: 'eye-line' },
        { x: 0.5, y: 0.55, label: 'shoulder-center' },
      ],
    };

    expect(guide.category).toBe('PORTRAIT');
    expect(guide.landmarks).toHaveLength(2);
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
});
