import { describe, expect, it } from 'vitest';
import { PoseGuideCatalog } from '@domain/models/PoseGuideCatalog';

describe('PoseGuideCatalog', () => {
  it('exposes coherent built-in pose guides with valid normalized landmarks', () => {
    const all = PoseGuideCatalog.getAll();

    expect(all.length).toBeGreaterThanOrEqual(6);
    for (const guide of all) {
      expect(guide.id.trim().length).toBeGreaterThan(0);
      expect(guide.landmarks.length).toBeGreaterThan(0);

      for (const lm of guide.landmarks) {
        expect(lm.x).toBeGreaterThanOrEqual(0);
        expect(lm.x).toBeLessThanOrEqual(1);
        expect(lm.y).toBeGreaterThanOrEqual(0);
        expect(lm.y).toBeLessThanOrEqual(1);
      }
    }
  });

  it('filters guides by category and subject gender', () => {
    expect(PoseGuideCatalog.getByCategory('PORTRAIT').length).toBeGreaterThanOrEqual(2);
    expect(PoseGuideCatalog.getByCategory('SELFIE').length).toBeGreaterThanOrEqual(2);
    expect(PoseGuideCatalog.getByCategory('SOLO').length).toBeGreaterThanOrEqual(1);
    expect(PoseGuideCatalog.getByCategory('SEATED').length).toBeGreaterThanOrEqual(1);

    const maleGuides = PoseGuideCatalog.getByGender('MALE');
    const femaleGuides = PoseGuideCatalog.getByGender('FEMALE');
    expect(maleGuides.length).toBeGreaterThanOrEqual(6);
    expect(femaleGuides).toHaveLength(0);
  });

  it('finds a pose guide by id and returns undefined when missing', () => {
    expect(PoseGuideCatalog.findById('portrait-thirds')?.category).toBe('PORTRAIT');
    expect(PoseGuideCatalog.findById('selfie-collar')?.category).toBe('SELFIE');
    expect(PoseGuideCatalog.findById('non-existent-id')).toBeUndefined();
  });
});
