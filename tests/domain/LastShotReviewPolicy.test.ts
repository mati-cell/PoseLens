import { describe, expect, it } from 'vitest';
import { PoseGuideCatalog } from '@domain/models/PoseGuideCatalog';
import {
  DEFAULT_SHOW_POSE_COMPARISON,
  LastShotReviewPolicy,
  POSE_COMPARISON_OVERLAY_OPACITY,
} from '@domain/validation/LastShotReviewPolicy';

describe('LastShotReviewPolicy', () => {
  it('creates a metadata record for a captured photo with optional active pose context and mirror state', () => {
    const guide = PoseGuideCatalog.getDefault();
    const record = LastShotReviewPolicy.createShot(' file:///cache/photo-1.jpg ', 1700000000000, guide);
    const mirroredRecord = LastShotReviewPolicy.createShot(
      'file:///cache/photo-2.jpg',
      1700000000500,
      guide,
      true,
    );
    const cleanCameraRecord = LastShotReviewPolicy.createShot(
      'file:///cache/photo-3.jpg',
      1700000001000,
      null,
      true,
    );

    expect(record).toEqual({
      uri: 'file:///cache/photo-1.jpg',
      capturedAtEpochMs: 1700000000000,
      poseId: guide.id,
      poseTitle: guide.title,
      poseMirrored: false,
    });
    expect(mirroredRecord?.poseMirrored).toBe(true);
    expect(cleanCameraRecord?.poseMirrored).toBe(false);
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

  it('toggles and resets pose comparison state only when shot has an active pose', () => {
    const guide = PoseGuideCatalog.getDefault();
    const withPose = LastShotReviewPolicy.createShot('file:///a.jpg', 1700000000000, guide, true);
    const cleanShot = LastShotReviewPolicy.createShot('file:///b.jpg', 1700000000000, null);

    expect(DEFAULT_SHOW_POSE_COMPARISON).toBe(false);
    expect(POSE_COMPARISON_OVERLAY_OPACITY).toBe(0.38);

    expect(LastShotReviewPolicy.canCompareWithPose(withPose)).toBe(true);
    expect(LastShotReviewPolicy.canCompareWithPose(cleanShot)).toBe(false);
    expect(LastShotReviewPolicy.canCompareWithPose(null)).toBe(false);

    expect(LastShotReviewPolicy.togglePoseComparison(false, withPose)).toBe(true);
    expect(LastShotReviewPolicy.togglePoseComparison(true, withPose)).toBe(false);
    expect(LastShotReviewPolicy.togglePoseComparison(false, cleanShot)).toBe(false);
    expect(LastShotReviewPolicy.resetPoseComparison()).toBe(false);
  });

  it('resolves comparison overlay key, mirror state, and fixed subtle opacity cleanly', () => {
    const guide = PoseGuideCatalog.getDefault();
    const mirroredShot = LastShotReviewPolicy.createShot(
      'file:///a.jpg',
      1700000000000,
      guide,
      true,
    );

    expect(LastShotReviewPolicy.resolveComparisonOverlay(mirroredShot, false)).toEqual({
      visible: false,
      overlayKey: null,
      mirrored: false,
      opacity: 0.38,
    });

    expect(LastShotReviewPolicy.resolveComparisonOverlay(mirroredShot, true, false)).toEqual({
      visible: false,
      overlayKey: null,
      mirrored: false,
      opacity: 0.38,
    });

    expect(LastShotReviewPolicy.resolveComparisonOverlay(mirroredShot, true, true)).toEqual({
      visible: true,
      overlayKey: guide.id,
      mirrored: true,
      opacity: 0.38,
    });
  });
});
