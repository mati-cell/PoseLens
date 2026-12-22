import { describe, expect, it } from 'vitest';
import { PoseGuideCatalog } from '@domain/models/PoseGuideCatalog';
import { LastShotReviewPolicy } from '@domain/validation/LastShotReviewPolicy';

describe('LastShotReviewPolicy', () => {
  it('creates a metadata record for a captured photo with optional active pose context', () => {
    const guide = PoseGuideCatalog.getDefault();
    const record = LastShotReviewPolicy.createShot(' file:///cache/photo-1.jpg ', 1700000000000, guide);

    expect(record).toEqual({
      uri: 'file:///cache/photo-1.jpg',
      capturedAtEpochMs: 1700000000000,
      poseId: guide.id,
      poseTitle: guide.title,
    });
  });

  it('returns null when URI is blank or captured timestamp is invalid', () => {
    expect(LastShotReviewPolicy.createShot('   ', 1700000000000, null)).toBeNull();
    expect(LastShotReviewPolicy.createShot('file:///a.jpg', Number.NaN, null)).toBeNull();
  });

  it('hides thumbnail pill when no photo exists or when studio controls are hidden', () => {
    const record = LastShotReviewPolicy.createShot('file:///a.jpg', 1700000000000, null);

    expect(LastShotReviewPolicy.shouldShowThumbnail(null, true)).toBe(false);
    expect(LastShotReviewPolicy.shouldShowThumbnail(record, false)).toBe(false);
    expect(LastShotReviewPolicy.shouldShowThumbnail(record, true)).toBe(true);
  });

  it('clears the last-shot preview only when its matching URI is discarded', () => {
    const record = LastShotReviewPolicy.createShot('file:///a.jpg', 1700000000000, null);

    expect(LastShotReviewPolicy.clearIfMatchesUri(record, 'file:///other.jpg')).toEqual(record);
    expect(LastShotReviewPolicy.clearIfMatchesUri(record, 'file:///a.jpg')).toBeNull();
    expect(LastShotReviewPolicy.clearIfMatchesUri(null, 'file:///a.jpg')).toBeNull();
  });
});
