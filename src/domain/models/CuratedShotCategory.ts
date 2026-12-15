export const CURATED_SHOT_CATEGORIES = ['POST', 'KEEP', 'DELETE'] as const;

export type CuratedShotCategory = (typeof CURATED_SHOT_CATEGORIES)[number];
