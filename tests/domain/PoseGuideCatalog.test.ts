import { describe, expect, it } from 'vitest';
import { PoseGuideCatalog } from '@domain/models/PoseGuideCatalog';

describe('PoseGuideCatalog', () => {
  it('exposes built-in pose guides with valid normalized landmarks', () => {
    const all = PoseGuideCatalog.getAll();

    expect(all.length).toBeGreaterThanOrEqual(4);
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

  it('filters guides by category', () => {
    const selfies = PoseGuideCatalog.getByCategory('SELFIE');

    expect(selfies.length).toBeGreaterThanOrEqual(1);
    expect(selfies.every((g) => g.category === 'SELFIE')).toBe(true);
  });
});
