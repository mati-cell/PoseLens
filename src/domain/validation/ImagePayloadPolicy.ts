import { DomainError } from '@domain/errors/DomainError';

export const DEFAULT_MAX_IMAGE_EDGE_PX = 1024;
export const FAST_COACH_MAX_IMAGE_EDGE_PX = 512;
export const LIVE_HUD_MAX_IMAGE_EDGE_PX = 384;
export const DEFAULT_JPEG_QUALITY = 0.8;
export const LIVE_HUD_JPEG_QUALITY = 0.55;

export interface TargetImageDimensions {
  readonly width: number;
  readonly height: number;
  readonly needsResize: boolean;
}

export const ImagePayloadPolicy = {
  computeTargetDimensions(
    sourceWidth: number,
    sourceHeight: number,
    maxEdgePx = DEFAULT_MAX_IMAGE_EDGE_PX,
  ): TargetImageDimensions {
    if (sourceWidth <= 0 || sourceHeight <= 0 || !Number.isFinite(sourceWidth) || !Number.isFinite(sourceHeight)) {
      throw new DomainError(
        'INVALID_IMAGE_DIMENSIONS',
        `Source image dimensions must be positive numbers (received ${sourceWidth}x${sourceHeight}).`,
      );
    }

    if (maxEdgePx <= 0 || !Number.isFinite(maxEdgePx)) {
      throw new DomainError(
        'INVALID_IMAGE_MAX_EDGE',
        `Max edge must be a positive number (received ${maxEdgePx}).`,
      );
    }

    const longestEdge = Math.max(sourceWidth, sourceHeight);
    if (longestEdge <= maxEdgePx) {
      return {
        width: Math.round(sourceWidth),
        height: Math.round(sourceHeight),
        needsResize: false,
      };
    }

    const scale = maxEdgePx / longestEdge;
    return {
      width: Math.max(1, Math.round(sourceWidth * scale)),
      height: Math.max(1, Math.round(sourceHeight * scale)),
      needsResize: true,
    };
  },
};
