import { describe, expect, it } from 'vitest';
import { DomainError } from '@domain/errors/DomainError';
import {
  DEFAULT_FREE_CAMERA_TARGET_ZONE,
  FramingZonePolicy,
} from '@domain/validation/FramingZonePolicy';

describe('FramingZonePolicy', () => {
  it('provides a centered default TARGET_GUIDE zone within normalized 0..1 bounds', () => {
    const { kind, box } = DEFAULT_FREE_CAMERA_TARGET_ZONE;

    expect(kind).toBe('TARGET_GUIDE');
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(1);
    expect(box.y + box.height).toBeLessThanOrEqual(1);
  });

  it('normalizes and clamps out-of-range coordinates safely within 0..1', () => {
    const normalized = FramingZonePolicy.normalizeBox({
      x: -0.2,
      y: 0.85,
      width: 0.7,
      height: 0.4,
    });

    expect(normalized.x).toBe(0);
    expect(normalized.y).toBe(0.85);
    expect(normalized.width).toBe(0.7);
    expect(normalized.height).toBeCloseTo(0.15, 5);
  });

  it('rejects non-positive or non-finite bounding box dimensions with DomainError', () => {
    expect(() =>
      FramingZonePolicy.normalizeBox({ x: 0.2, y: 0.2, width: 0, height: 0.4 }),
    ).toThrow(DomainError);
    expect(() =>
      FramingZonePolicy.normalizeBox({ x: 0.2, y: 0.2, width: 0.3, height: -0.1 }),
    ).toThrow(DomainError);
    expect(() =>
      FramingZonePolicy.normalizeBox({ x: Number.NaN, y: 0.2, width: 0.3, height: 0.3 }),
    ).toThrow(DomainError);
  });
});
