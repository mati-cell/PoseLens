import { describe, expect, it } from 'vitest';
import { FavoritePosesPolicy } from '@domain/validation/FavoritePosesPolicy';

describe('FavoritePosesPolicy', () => {
  it('adds and removes a pose without mutating the input array or creating duplicates', () => {
    const initial = ['standing_pockets_stride'] as const;

    const added = FavoritePosesPolicy.toggleFavoritePoseId(initial, 'leaning_wall_shoulder');
    expect(added).toEqual(['standing_pockets_stride', 'leaning_wall_shoulder']);
    expect(initial).toEqual(['standing_pockets_stride']);

    const removed = FavoritePosesPolicy.toggleFavoritePoseId(added, 'standing_pockets_stride');
    expect(removed).toEqual(['leaning_wall_shoulder']);
  });

  it('sanitizes malformed values, deduplicates favorites, and preserves valid pose IDs only', () => {
    expect(FavoritePosesPolicy.sanitizeFavoritePoseIds(null)).toEqual([]);
    expect(FavoritePosesPolicy.sanitizeFavoritePoseIds('standing_pockets_stride')).toEqual([]);

    const cleaned = FavoritePosesPolicy.sanitizeFavoritePoseIds([
      'standing_pockets_stride',
      123,
      'invalid_pose_id',
      'standing_pockets_stride',
      'selfie_hand_chin',
      '',
    ]);

    expect(cleaned).toEqual(['standing_pockets_stride', 'selfie_hand_chin']);
  });

  it('reports whether a pose is currently favorited', () => {
    const favorites = ['standing_cuff_adjust', 'mirror_classic_chest'] as const;

    expect(FavoritePosesPolicy.isFavorite(favorites, 'mirror_classic_chest')).toBe(true);
    expect(FavoritePosesPolicy.isFavorite(favorites, 'walking_side_stride')).toBe(false);
    expect(FavoritePosesPolicy.isFavorite(favorites, null)).toBe(false);
  });
});
