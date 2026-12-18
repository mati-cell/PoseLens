import { describe, expect, it } from 'vitest';
import { PoseGuideCatalog } from '@domain/models/PoseGuideCatalog';
import { PoseNavigationPolicy } from '@domain/validation/PoseNavigationPolicy';

describe('PoseNavigationPolicy', () => {
  it('steps forward and backward cleanly with wrap-around within the active category', () => {
    const standing = PoseGuideCatalog.getByCategory('STANDING');
    const first = standing[0]!;
    const last = standing[standing.length - 1]!;

    const nextFromFirst = PoseNavigationPolicy.stepInCategory(first, 'NEXT');
    expect(nextFromFirst?.id).toBe(standing[1]?.id);

    const wrappedBack = PoseNavigationPolicy.stepInCategory(first, 'PREV');
    expect(wrappedBack?.id).toBe(last.id);

    const wrappedForward = PoseNavigationPolicy.stepInCategory(last, 'NEXT');
    expect(wrappedForward?.id).toBe(first.id);
  });

  it('returns null when no active guide is selected', () => {
    expect(PoseNavigationPolicy.stepInCategory(null, 'NEXT')).toBeNull();
    expect(PoseNavigationPolicy.stepInCategory(null, 'PREV')).toBeNull();
  });

  it('returns accurate 1-based category index metadata for the active pose', () => {
    const secondLeaning = PoseGuideCatalog.getByCategory('LEANING')[1]!;
    expect(PoseNavigationPolicy.getCategoryPosition(secondLeaning)).toEqual({
      position: 2,
      total: 5,
    });
    expect(PoseNavigationPolicy.getCategoryPosition(null)).toBeNull();
  });
});
