import type { PoseCategory, PoseGuide, PoseGuideId } from '@domain/models/PoseGuide';
import { FavoritePosesPolicy } from '@domain/validation/FavoritePosesPolicy';

export type PosePickerFilterTab = 'ALL' | 'FAVORITES' | PoseCategory;

export const QUICK_SEARCH_SUGGESTIONS: readonly string[] = Object.freeze([
  'bolsillo',
  'pared',
  'café',
  'espejo',
  'selfie',
  'retrato',
]);

const CATEGORY_SEARCH_ALIASES: Record<PoseCategory, string> = {
  STANDING: 'de pie parado cuerpo entero',
  THREE_QUARTER: '3/4 tres cuartos plano americano medio editorial',
  LEANING: 'apoyado pared baranda columna',
  SEATED: 'sentado escalon silla banco mesa cafe',
  WALKING: 'caminando paso movimiento calle',
  MIRROR: 'espejo reflejo outfit',
  SELFIE: 'selfie frontal cara',
  PORTRAIT: 'retrato primer plano busto perfil',
};

function stripDiacritics(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function buildHaystack(guide: PoseGuide): { title: string; full: string } {
  const normalizedTitle = PoseSearchPolicy.normalizeSearchText(guide.title);
  const categoryAliases = CATEGORY_SEARCH_ALIASES[guide.category] ?? '';
  const full = PoseSearchPolicy.normalizeSearchText(
    `${guide.title} ${categoryAliases} ${guide.subjectCue} ${guide.photographerCue}`,
  );
  return { title: normalizedTitle, full };
}

function scoreMatch(title: string, tokens: readonly string[]): number {
  let score = 0;
  for (const token of tokens) {
    if (title.startsWith(token)) {
      score += 3;
    } else if (title.includes(token)) {
      score += 2;
    } else {
      score += 1;
    }
  }
  return score;
}

/**
 * Pure domain search and tab-selection rules for the pose catalog picker.
 */
export const PoseSearchPolicy = {
  normalizeSearchText(raw: string): string {
    return stripDiacritics(raw).trim().toLowerCase().replace(/\s+/g, ' ');
  },

  filterGuides(guides: readonly PoseGuide[], rawQuery: string): readonly PoseGuide[] {
    const normalized = PoseSearchPolicy.normalizeSearchText(rawQuery);
    if (normalized.length === 0) {
      return guides;
    }

    const tokens = normalized.split(' ').filter((token) => token.length > 0);
    if (tokens.length === 0) {
      return guides;
    }

    const scored: { guide: PoseGuide; score: number }[] = [];
    for (const guide of guides) {
      const { title, full } = buildHaystack(guide);
      const allTokensMatch = tokens.every((token) => full.includes(token));
      if (allTokensMatch) {
        scored.push({ guide, score: scoreMatch(title, tokens) });
      }
    }

    scored.sort((left, right) => right.score - left.score);
    return scored.map((entry) => entry.guide);
  },

  selectGuidesForPicker(
    guides: readonly PoseGuide[],
    filterTab: PosePickerFilterTab,
    favoritePoseIds: readonly PoseGuideId[],
    rawQuery: string,
  ): readonly PoseGuide[] {
    let tabGuides: readonly PoseGuide[];
    if (filterTab === 'ALL') {
      tabGuides = guides;
    } else if (filterTab === 'FAVORITES') {
      tabGuides = guides.filter((guide) =>
        FavoritePosesPolicy.isFavorite(favoritePoseIds, guide.id),
      );
    } else {
      tabGuides = guides.filter((guide) => guide.category === filterTab);
    }

    return PoseSearchPolicy.filterGuides(tabGuides, rawQuery);
  },
};
