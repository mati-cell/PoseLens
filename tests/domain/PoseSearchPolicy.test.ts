import { describe, expect, it } from 'vitest';
import { PoseGuideCatalog } from '@domain/models/PoseGuideCatalog';
import { PoseSearchPolicy, QUICK_SEARCH_SUGGESTIONS } from '@domain/validation/PoseSearchPolicy';

describe('PoseSearchPolicy', () => {
  const allGuides = PoseGuideCatalog.getAll();

  it('normalizes casing, extra whitespace, and diacritics consistently', () => {
    expect(PoseSearchPolicy.normalizeSearchText('  Ángulo  Ménton  ')).toBe('angulo menton');
    expect(PoseSearchPolicy.normalizeSearchText('Café   +   Puño')).toBe('cafe + puno');
  });

  it('matches queries insensitively to accents and supports multi-token queries across title, category, and cues', () => {
    const mentonMatches = PoseSearchPolicy.filterGuides(allGuides, 'menton');
    expect(mentonMatches.map((guide) => guide.id)).toContain('seated_steps_chin');
    expect(mentonMatches.map((guide) => guide.id)).toContain('selfie_hand_chin');

    const cafeMatches = PoseSearchPolicy.filterGuides(allGuides, 'cafe');
    expect(cafeMatches.map((guide) => guide.id)).toContain('seated_cafe_table');

    const comboMatches = PoseSearchPolicy.filterGuides(allGuides, 'espejo sentado');
    expect(comboMatches.map((guide) => guide.id)).toEqual(['mirror_seated_low']);

    expect(
      PoseSearchPolicy.filterGuides(allGuides, 'cinturon').map((guide) => guide.id),
    ).toContain('standing_belt_adjust');
    expect(
      PoseSearchPolicy.filterGuides(allGuides, 'cuclillas').map((guide) => guide.id),
    ).toContain('mirror_side_crouch');
    expect(
      PoseSearchPolicy.filterGuides(allGuides, 'mejilla').map((guide) => guide.id),
    ).toContain('portrait_hand_on_cheek');
    expect(
      PoseSearchPolicy.filterGuides(allGuides, 'editorial').map((guide) => guide.id),
    ).toContain('stand_no_face');
    expect(
      PoseSearchPolicy.filterGuides(allGuides, 'paso').map((guide) => guide.id),
    ).toContain('stand_kick');
    expect(
      PoseSearchPolicy.selectGuidesForPicker(allGuides, 'THREE_QUARTER', [], '').length,
    ).toBeGreaterThanOrEqual(5);
  });

  it('ranks title matches ahead of cue-only matches while returning all guides for blank queries', () => {
    expect(PoseSearchPolicy.filterGuides(allGuides, '   ')).toHaveLength(allGuides.length);

    const relMatches = PoseSearchPolicy.filterGuides(allGuides, 'reloj');
    expect(relMatches[0]?.id).toBe('standing_cuff_adjust');
  });

  it('combines tab filtering, favorites filtering, and text search cleanly', () => {
    const favorites = ['standing_pockets_stride', 'mirror_classic_chest'] as const;

    const favSearch = PoseSearchPolicy.selectGuidesForPicker(
      allGuides,
      'FAVORITES',
      favorites,
      'espejo',
    );
    expect(favSearch.map((guide) => guide.id)).toEqual(['mirror_classic_chest']);

    const categoryAll = PoseSearchPolicy.selectGuidesForPicker(
      allGuides,
      'STANDING',
      favorites,
      '',
    );
    expect(categoryAll).toEqual(PoseGuideCatalog.getByCategory('STANDING'));

    const capMatches = PoseSearchPolicy.filterGuides(allGuides, 'gorra');
    expect(capMatches.map((guide) => guide.id)).toContain('selfie_cap');

    const mirrorHairMatches = PoseSearchPolicy.filterGuides(allGuides, 'espejo pelo');
    expect(mirrorHairMatches.map((guide) => guide.id)).toContain('mirror_hair_ruffle');

    const mirrorBackMatches = PoseSearchPolicy.filterGuides(allGuides, 'espaldas');
    expect(mirrorBackMatches.map((guide) => guide.id)).toContain('mirror_back_stance');

    const phoneLeanMatches = PoseSearchPolicy.filterGuides(allGuides, 'celular columna');
    expect(phoneLeanMatches.map((guide) => guide.id)).toContain('stand_lean_phone');

    const seatedBackMatches = PoseSearchPolicy.filterGuides(allGuides, 'sentado atras');
    expect(seatedBackMatches.map((guide) => guide.id)).toContain('seated_gaze_back');

    const editorialFistMatches = PoseSearchPolicy.filterGuides(allGuides, 'editorial puno');
    expect(editorialFistMatches.map((guide) => guide.id)).toContain('portrait_bored');

    expect(QUICK_SEARCH_SUGGESTIONS.length).toBeGreaterThanOrEqual(4);
  });
});
