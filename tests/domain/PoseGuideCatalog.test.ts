import { describe, expect, it } from 'vitest';
import type { PoseCategory } from '@domain/models/PoseGuide';
import { PoseGuideCatalog } from '@domain/models/PoseGuideCatalog';

const EXPECTED_CATEGORY_COUNTS: Record<PoseCategory, number> = {
  STANDING: 6,
  LEANING: 5,
  SEATED: 5,
  WALKING: 4,
  MIRROR: 4,
  SELFIE: 4,
  PORTRAIT: 4,
};

describe('PoseGuideCatalog', () => {
  it('contains 32 unique male pose guides across 7 categories with subjectCue and photographerCue', () => {
    const all = PoseGuideCatalog.getAll();
    const ids = new Set(all.map((guide) => guide.id));

    expect(all).toHaveLength(32);
    expect(ids.size).toBe(32);

    for (const guide of all) {
      expect(guide.title.trim().length).toBeGreaterThan(0);
      expect(guide.subjectCue.trim().length).toBeGreaterThan(0);
      expect(guide.photographerCue.trim().length).toBeGreaterThan(0);
      expect(guide.overlayKey).toBe(guide.id);
    }
  });

  it('matches exact counts across all 7 categories', () => {
    for (const [category, expectedCount] of Object.entries(EXPECTED_CATEGORY_COUNTS)) {
      const guides = PoseGuideCatalog.getByCategory(category as PoseCategory);
      expect(guides, `Category ${category} count`).toHaveLength(expectedCount);
    }
  });

  it('exposes standing_pockets_stride as default guide and resolves findById', () => {
    const defaultGuide = PoseGuideCatalog.getDefault();

    expect(defaultGuide.id).toBe('standing_pockets_stride');
    expect(PoseGuideCatalog.findById('selfie_hand_chin')?.category).toBe('SELFIE');
    expect(PoseGuideCatalog.findById('mirror_classic_chest')?.category).toBe('MIRROR');
    expect(PoseGuideCatalog.findById('portrait_collar_adjust')?.category).toBe('PORTRAIT');
    expect(PoseGuideCatalog.findById('unknown_pose')).toBeUndefined();
  });
});
