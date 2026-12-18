import type { PoseGuide } from '@domain/models/PoseGuide';
import { PoseGuideCatalog } from '@domain/models/PoseGuideCatalog';

export type PoseNavigationDirection = 'PREV' | 'NEXT';

export interface CategoryPosePosition {
  readonly position: number;
  readonly total: number;
}

/**
 * Pure navigation rules for stepping forward/backward through poses within the active category.
 */
export const PoseNavigationPolicy = {
  stepInCategory(current: PoseGuide | null, direction: PoseNavigationDirection): PoseGuide | null {
    if (current === null) {
      return null;
    }

    const categoryGuides = PoseGuideCatalog.getByCategory(current.category);
    if (categoryGuides.length === 0) {
      return null;
    }

    const currentIndex = categoryGuides.findIndex((guide) => guide.id === current.id);
    if (currentIndex === -1) {
      return categoryGuides[0] ?? null;
    }

    const offset = direction === 'NEXT' ? 1 : -1;
    const nextIndex = (currentIndex + offset + categoryGuides.length) % categoryGuides.length;
    return categoryGuides[nextIndex] ?? null;
  },

  getCategoryPosition(current: PoseGuide | null): CategoryPosePosition | null {
    if (current === null) {
      return null;
    }

    const categoryGuides = PoseGuideCatalog.getByCategory(current.category);
    const currentIndex = categoryGuides.findIndex((guide) => guide.id === current.id);
    if (currentIndex === -1) {
      return null;
    }

    return {
      position: currentIndex + 1,
      total: categoryGuides.length,
    };
  },
};
