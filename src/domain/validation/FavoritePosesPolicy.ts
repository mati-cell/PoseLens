import { POSE_GUIDE_IDS, type PoseGuideId } from '@domain/models/PoseGuide';

const VALID_POSE_ID_SET: ReadonlySet<string> = new Set<string>(POSE_GUIDE_IDS);

/**
 * Pure domain rules for managing curated favorite pose identifiers without duplicates.
 */
export const FavoritePosesPolicy = {
  isValidPoseId(value: unknown): value is PoseGuideId {
    return typeof value === 'string' && VALID_POSE_ID_SET.has(value);
  },

  sanitizeFavoritePoseIds(raw: unknown): PoseGuideId[] {
    if (!Array.isArray(raw)) {
      return [];
    }

    const seen = new Set<PoseGuideId>();
    const sanitized: PoseGuideId[] = [];
    for (const item of raw) {
      if (FavoritePosesPolicy.isValidPoseId(item) && !seen.has(item)) {
        seen.add(item);
        sanitized.push(item);
      }
    }
    return sanitized;
  },

  isFavorite(favorites: readonly PoseGuideId[], poseId: string | null | undefined): boolean {
    if (!poseId || !FavoritePosesPolicy.isValidPoseId(poseId)) {
      return false;
    }
    return favorites.includes(poseId);
  },

  toggleFavoritePoseId(favorites: readonly PoseGuideId[], poseId: PoseGuideId): PoseGuideId[] {
    const cleanFavorites = FavoritePosesPolicy.sanitizeFavoritePoseIds(favorites);
    if (cleanFavorites.includes(poseId)) {
      return cleanFavorites.filter((id) => id !== poseId);
    }
    return [...cleanFavorites, poseId];
  },
};
