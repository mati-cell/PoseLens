import { describe, expect, it } from 'vitest';
import { PoseGuideCatalog } from '@domain/models/PoseGuideCatalog';

describe('PoseGuideCatalog', () => {
  it('exposes built-in pose guides with valid normalized landmarks', () => {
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

  it('filters guides by every supported category', () => {
    expect(PoseGuideCatalog.getByCategory('PORTRAIT').length).toBeGreaterThanOrEqual(2);
    expect(PoseGuideCatalog.getByCategory('SELFIE').length).toBeGreaterThanOrEqual(2);
    expect(PoseGuideCatalog.getByCategory('SOLO').length).toBeGreaterThanOrEqual(1);
    expect(PoseGuideCatalog.getByCategory('COUPLE').length).toBeGreaterThanOrEqual(2);
  });

  it('finds a pose guide by id and returns undefined when missing', () => {
    expect(PoseGuideCatalog.findById('portrait-thirds')?.category).toBe('PORTRAIT');
    expect(PoseGuideCatalog.findById('non-existent-id')).toBeUndefined();
  });
});
