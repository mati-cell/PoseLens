import type { PoseGuide, PoseGuideId } from '@domain/models/PoseGuide';

export interface LastCapturedShot {
  readonly uri: string;
  readonly capturedAtEpochMs: number;
  readonly poseId: PoseGuideId | null;
  readonly poseTitle: string | null;
}

export const LastShotReviewPolicy = {
  createShot(
    uri: string,
    capturedAtEpochMs: number,
    guide: PoseGuide | null,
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
} as const;
