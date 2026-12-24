import type { PoseGuide, PoseGuideId, PoseOverlayKey } from '@domain/models/PoseGuide';

export const DEFAULT_SHOW_POSE_COMPARISON = false;
export const POSE_COMPARISON_OVERLAY_OPACITY = 0.38;

export interface LastCapturedShot {
  readonly uri: string;
  readonly capturedAtEpochMs: number;
  readonly poseId: PoseGuideId | null;
  readonly poseTitle: string | null;
  readonly poseMirrored: boolean;
}

export interface PoseComparisonOverlayState {
  readonly visible: boolean;
  readonly overlayKey: PoseOverlayKey | null;
  readonly mirrored: boolean;
  readonly opacity: number;
}

export const LastShotReviewPolicy = {
  createShot(
    uri: string,
    capturedAtEpochMs: number,
    guide: PoseGuide | null,
    poseMirrored = false,
  ): LastCapturedShot | null {
    const normalizedUri = uri.trim();
    if (normalizedUri.length === 0 || !Number.isFinite(capturedAtEpochMs)) {
      return null;
    }

    return Object.freeze({
      uri: normalizedUri,
      capturedAtEpochMs,
      poseId: guide?.id ?? null,
      poseTitle: guide?.title ?? null,
      poseMirrored: guide !== null && Boolean(poseMirrored),
    });
  },

  shouldShowThumbnail(shot: LastCapturedShot | null, controlsVisible: boolean): boolean {
    return shot !== null && controlsVisible;
  },

  clearIfMatchesUri(
    shot: LastCapturedShot | null,
    removedUri: string,
  ): LastCapturedShot | null {
    if (!shot) {
      return null;
    }
    return shot.uri === removedUri ? null : shot;
  },

  canCompareWithPose(shot: LastCapturedShot | null): boolean {
    return shot !== null && shot.poseId !== null;
  },

  togglePoseComparison(current: boolean, shot: LastCapturedShot | null): boolean {
    if (!LastShotReviewPolicy.canCompareWithPose(shot)) {
      return false;
    }
    return !current;
  },

  resetPoseComparison(): boolean {
    return DEFAULT_SHOW_POSE_COMPARISON;
  },

  resolveComparisonOverlay(
    shot: LastCapturedShot | null,
    showPoseComparison: boolean,
    imageReady = true,
  ): PoseComparisonOverlayState {
    if (!showPoseComparison || !imageReady || !shot || shot.poseId === null) {
      return Object.freeze({
        visible: false,
        overlayKey: null,
        mirrored: false,
        opacity: POSE_COMPARISON_OVERLAY_OPACITY,
      });
    }

    return Object.freeze({
      visible: true,
      overlayKey: shot.poseId,
      mirrored: shot.poseMirrored,
      opacity: POSE_COMPARISON_OVERLAY_OPACITY,
    });
  },
} as const;
