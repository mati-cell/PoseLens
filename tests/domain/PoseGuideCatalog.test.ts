import { describe, expect, it } from 'vitest';
import type { PoseCategory } from '@domain/models/PoseGuide';
import { PoseGuideCatalog } from '@domain/models/PoseGuideCatalog';

const EXPECTED_CATEGORY_COUNTS: Record<PoseCategory, number> = {
  STANDING: 6,
  THREE_QUARTER: 6,
  LEANING: 5,
  SEATED: 10,
  WALKING: 4,
  MIRROR: 7,
  SELFIE: 6,
  PORTRAIT: 6,
};

describe('PoseGuideCatalog', () => {
  it('contains 50 unique male pose guides across 8 categories with subjectCue and photographerCue', () => {
    const all = PoseGuideCatalog.getAll();
    const ids = new Set(all.map((guide) => guide.id));

    expect(all).toHaveLength(50);
    expect(ids.size).toBe(50);

    for (const guide of all) {
      expect(guide.title.trim().length).toBeGreaterThan(0);
      expect(guide.subjectCue.trim().length).toBeGreaterThan(0);
      expect(guide.photographerCue.trim().length).toBeGreaterThan(0);
      expect(guide.overlayKey).toBe(guide.id);
    }
  });

  it('matches exact counts across all 8 categories', () => {
    for (const [category, expectedCount] of Object.entries(EXPECTED_CATEGORY_COUNTS)) {
      const guides = PoseGuideCatalog.getByCategory(category as PoseCategory);
      expect(guides, `Category ${category} count`).toHaveLength(expectedCount);
    }
  });

  it('exposes standing_pockets_stride as default guide and resolves findById across categories including THREE_QUARTER', () => {
    const defaultGuide = PoseGuideCatalog.getDefault();

    expect(defaultGuide.id).toBe('standing_pockets_stride');
    expect(PoseGuideCatalog.findById('standing_cuff_adjust')?.category).toBe('THREE_QUARTER');
    expect(PoseGuideCatalog.findById('stand_no_face')?.category).toBe('THREE_QUARTER');
    expect(PoseGuideCatalog.findById('stand_kick')?.category).toBe('STANDING');
    expect(PoseGuideCatalog.findById('stand_lean_phone')?.category).toBe('THREE_QUARTER');
    expect(PoseGuideCatalog.findById('mirror_back_stance')?.category).toBe('MIRROR');
    expect(PoseGuideCatalog.findById('mirror_hair_ruffle')?.category).toBe('MIRROR');
    expect(PoseGuideCatalog.findById('seated_gaze_back')?.category).toBe('SEATED');
    expect(PoseGuideCatalog.findById('seated_turned_away')?.category).toBe('SEATED');
    expect(PoseGuideCatalog.findById('seated_spread_out')?.category).toBe('SEATED');
    expect(PoseGuideCatalog.findById('selfie_cap')?.category).toBe('SELFIE');
    expect(PoseGuideCatalog.findById('portrait_bored')?.category).toBe('PORTRAIT');
    expect(PoseGuideCatalog.findById('selfie_hand_chin')?.category).toBe('SELFIE');
    expect(PoseGuideCatalog.findById('selfie_sunglasses')?.category).toBe('SELFIE');
    expect(PoseGuideCatalog.findById('mirror_classic_chest')?.category).toBe('MIRROR');
    expect(PoseGuideCatalog.findById('mirror_side_crouch')?.category).toBe('MIRROR');
    expect(PoseGuideCatalog.findById('standing_jacket_put_on')?.category).toBe('STANDING');
    expect(PoseGuideCatalog.findById('standing_belt_adjust')?.category).toBe('STANDING');
    expect(PoseGuideCatalog.findById('standing_coffee_hold')?.category).toBe('STANDING');
    expect(PoseGuideCatalog.findById('seated_long_legs')?.category).toBe('SEATED');
    expect(PoseGuideCatalog.findById('seated_crossed_look_away')?.category).toBe('SEATED');
    expect(PoseGuideCatalog.findById('portrait_collar_adjust')?.category).toBe('PORTRAIT');
    expect(PoseGuideCatalog.findById('portrait_hand_on_cheek')?.category).toBe('PORTRAIT');
    expect(PoseGuideCatalog.findById('unknown_pose')).toBeUndefined();
  });
});
