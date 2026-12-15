import { describe, expect, it } from 'vitest';
import { PoseGuideCatalog } from '@domain/models/PoseGuideCatalog';

describe('PoseGuideCatalog', () => {
  it('exposes built-in pose guides with valid normalized landmarks and connections', () => {
    const all = PoseGuideCatalog.getAll();

    expect(all.length).toBeGreaterThanOrEqual(10);
    for (const guide of all) {
      expect(guide.id.trim().length).toBeGreaterThan(0);
      expect(guide.landmarks.length).toBeGreaterThan(0);

      const labels = new Set<string>();
      for (const lm of guide.landmarks) {
        expect(lm.x).toBeGreaterThanOrEqual(0);
        expect(lm.x).toBeLessThanOrEqual(1);
        expect(lm.y).toBeGreaterThanOrEqual(0);
        expect(lm.y).toBeLessThanOrEqual(1);
        labels.add(lm.label);
      }

      if (guide.connections) {
        for (const [from, to] of guide.connections) {
          expect(labels.has(from), `${guide.id} connection "${from}" missing`).toBe(true);
          expect(labels.has(to), `${guide.id} connection "${to}" missing`).toBe(true);
        }
      }
    }
  });

  it('filters guides across all categories including MIRROR and SEATED', () => {
    expect(PoseGuideCatalog.getByCategory('PORTRAIT').length).toBeGreaterThanOrEqual(2);
    expect(PoseGuideCatalog.getByCategory('SELFIE').length).toBeGreaterThanOrEqual(2);
    expect(PoseGuideCatalog.getByCategory('SOLO').length).toBeGreaterThanOrEqual(1);
    expect(PoseGuideCatalog.getByCategory('COUPLE').length).toBeGreaterThanOrEqual(2);
    expect(PoseGuideCatalog.getByCategory('MIRROR').length).toBeGreaterThanOrEqual(2);
    expect(PoseGuideCatalog.getByCategory('SEATED').length).toBeGreaterThanOrEqual(2);
  });

  it('filters guides by subject gender including UNISEX guides', () => {
    const maleGuides = PoseGuideCatalog.getByGender('MALE');
    const femaleGuides = PoseGuideCatalog.getByGender('FEMALE');

    expect(maleGuides.length).toBeGreaterThanOrEqual(9);
    expect(femaleGuides.every((g) => g.subjectGender === 'FEMALE' || g.subjectGender === 'UNISEX')).toBe(
      true,
    );
  });

  it('finds a pose guide by id and returns undefined when missing', () => {
    expect(PoseGuideCatalog.findById('portrait-thirds')?.category).toBe('PORTRAIT');
    expect(PoseGuideCatalog.findById('mirror-classic')?.category).toBe('MIRROR');
    expect(PoseGuideCatalog.findById('non-existent-id')).toBeUndefined();
  });
});
