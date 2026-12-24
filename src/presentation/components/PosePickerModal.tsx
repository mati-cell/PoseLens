import React, { useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  FavoritePosesPolicy,
  type PoseGuide,
  type PoseGuideId,
  PoseGuideCatalog,
  type PosePickerFilterTab,
  PoseSearchPolicy,
  QUICK_SEARCH_SUGGESTIONS,
} from '@domain/index';
import { POSE_OVERLAY_ASSETS } from '@presentation/assets/poseOverlays';
import {
  CloseIcon,
  EyeIcon,
  HeartIcon,
  SearchIcon,
} from '@presentation/components/StudioIcons';
import {
  colors,
  MIN_TOUCH_TARGET_DP,
  radii,
  spacing,
  typography,
} from '@presentation/theme/tokens';

export interface PosePickerModalProps {
  readonly visible: boolean;
  readonly activeGuide: PoseGuide | null;
  readonly favoritePoseIds: readonly PoseGuideId[];
  readonly onToggleFavoritePose: (poseId: PoseGuideId) => void;
  readonly onSelectGuide: (guide: PoseGuide | null) => void;
  readonly onClose: () => void;
}

const FILTER_TABS: readonly { readonly id: PosePickerFilterTab; readonly label: string }[] = [
  { id: 'ALL', label: 'Todas' },
  { id: 'FAVORITES', label: 'Favoritas' },
  { id: 'PORTRAIT', label: 'Retrato' },
  { id: 'THREE_QUARTER', label: '3/4' },
  { id: 'STANDING', label: 'De pie' },
  { id: 'LEANING', label: 'Apoyado' },
  { id: 'SEATED', label: 'Sentado' },
  { id: 'WALKING', label: 'Caminando' },
  { id: 'MIRROR', label: 'Espejo' },
  { id: 'SELFIE', label: 'Selfie' },
];

export function PosePickerModal({
  visible,
  activeGuide,
  favoritePoseIds,
  onToggleFavoritePose,
  onSelectGuide,
  onClose,
}: PosePickerModalProps): React.JSX.Element {
  const [filterTab, setFilterTab] = useState<PosePickerFilterTab>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [inspectedGuide, setInspectedGuide] = useState<PoseGuide | null>(null);

  const allGuides = useMemo(() => PoseGuideCatalog.getAll(), []);
  const visibleGuides = useMemo(
    () => PoseSearchPolicy.selectGuidesForPicker(allGuides, filterTab, favoritePoseIds, searchQuery),
    [allGuides, favoritePoseIds, filterTab, searchQuery],
  );

  const hasActiveSearch = searchQuery.trim().length > 0;

  const handleClose = (): void => {
    setInspectedGuide(null);
    onClose();
  };

  const inspectedIsFavorite = inspectedGuide
    ? FavoritePosesPolicy.isFavorite(favoritePoseIds, inspectedGuide.id)
    : false;

  const countLabel = hasActiveSearch
    ? visibleGuides.length === 1
      ? '1 resultado'
      : `${visibleGuides.length} resultados`
    : visibleGuides.length === 1
      ? '1 pose'
      : `${visibleGuides.length} poses`;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerTitleGroup}>
              <Text style={styles.title} numberOfLines={1}>
                {inspectedGuide ? inspectedGuide.title : 'Elige una pose'}
              </Text>
              {!inspectedGuide ? (
                <Text style={styles.headerCount}>{countLabel}</Text>
              ) : null}
            </View>

            <View style={styles.headerActions}>
              {inspectedGuide ? (
                <Pressable
                  onPress={() => onToggleFavoritePose(inspectedGuide.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: inspectedIsFavorite }}
                  accessibilityLabel={
                    inspectedIsFavorite ? 'Quitar pose de favoritas' : 'Guardar pose en favoritas'
                  }
                  style={({ pressed }) => [styles.headerIconBtn, pressed && styles.pressed]}
                >
                  <HeartIcon
                    filled={inspectedIsFavorite}
                    size={19}
                    color={inspectedIsFavorite ? colors.accent : colors.textSecondary}
                  />
                </Pressable>
              ) : null}

              <Pressable
                onPress={inspectedGuide ? () => setInspectedGuide(null) : handleClose}
                accessibilityRole="button"
                accessibilityLabel={inspectedGuide ? 'Volver al catálogo' : 'Cerrar catálogo de poses'}
                style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
              >
                <Text style={styles.closeText}>{inspectedGuide ? 'Volver' : 'Cerrar'}</Text>
              </Pressable>
            </View>
          </View>

          {inspectedGuide ? (
            <View style={styles.detailView}>
              <View style={styles.detailImageBox}>
                <Image
                  source={POSE_OVERLAY_ASSETS[inspectedGuide.overlayKey]}
                  style={styles.detailImage}
                  resizeMode="contain"
                />
              </View>

              <View style={styles.cueCard}>
                <Text style={styles.cueHeading}>Qué hacer</Text>
                <Text style={styles.cueBody}>{inspectedGuide.subjectCue}</Text>
                <Text style={[styles.cueHeading, styles.cueGap]}>Tip de cámara</Text>
                <Text style={styles.cueBody}>{inspectedGuide.photographerCue}</Text>
              </View>

              <Pressable
                onPress={() => {
                  onSelectGuide(inspectedGuide);
                  setInspectedGuide(null);
                  onClose();
                }}
                accessibilityRole="button"
                style={({ pressed }) => [styles.usePoseButton, pressed && styles.pressed]}
              >
                <Text style={styles.usePoseButtonText}>Usar esta pose</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <View
                style={[
                  styles.searchFieldWrap,
                  searchFocused && styles.searchFieldFocused,
                ]}
              >
                <SearchIcon
                  size={17}
                  color={searchFocused || hasActiveSearch ? colors.accent : colors.textSecondary}
                />
                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  placeholder="Ej. bolsillo, pared, café, espejo…"
                  placeholderTextColor={colors.textSecondary}
                  returnKeyType="search"
                  autoCorrect={false}
                  style={styles.searchInput}
                  accessibilityLabel="Buscar pose por nombre o detalle"
                />
                {searchQuery.length > 0 ? (
                  <Pressable
                    onPress={() => setSearchQuery('')}
                    accessibilityRole="button"
                    accessibilityLabel="Limpiar búsqueda"
                    style={({ pressed }) => [styles.clearSearchBtn, pressed && styles.pressed]}
                  >
                    <CloseIcon size={15} color={colors.textSecondary} />
                  </Pressable>
                ) : null}
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.categoryScroll}
                contentContainerStyle={styles.categoryRow}
              >
                {FILTER_TABS.map((tab) => {
                  const selected = filterTab === tab.id;
                  const tabLabel =
                    tab.id === 'FAVORITES' && favoritePoseIds.length > 0
                      ? `${tab.label} (${favoritePoseIds.length})`
                      : tab.label;

                  return (
                    <Pressable
                      key={tab.id}
                      onPress={() => setFilterTab(tab.id)}
                      accessibilityRole="tab"
                      accessibilityState={{ selected }}
                      style={({ pressed }) => [
                        styles.categoryTab,
                        selected && styles.categoryTabActive,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={[styles.categoryText, selected && styles.categoryTextActive]}>
                        {tabLabel}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <ScrollView
                contentContainerStyle={styles.gridContainer}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                {!hasActiveSearch && filterTab === 'ALL' ? (
                  <Pressable
                    onPress={() => {
                      onSelectGuide(null);
                      onClose();
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Usar cámara limpia sin overlay"
                    style={({ pressed }) => [
                      styles.freeCameraRow,
                      activeGuide === null && styles.cardActive,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View style={styles.freeCameraLeft}>
                      <EyeIcon visible={false} size={16} color={colors.textSecondary} />
                      <Text style={styles.freeTitle}>Sin overlay · cámara limpia</Text>
                    </View>
                    {activeGuide === null ? (
                      <Text style={styles.freeActiveTag}>Activa</Text>
                    ) : null}
                  </Pressable>
                ) : null}

                {visibleGuides.length === 0 ? (
                  <View style={styles.emptyBox}>
                    {filterTab === 'FAVORITES' && !hasActiveSearch ? (
                      <>
                        <HeartIcon size={24} color={colors.textSecondary} />
                        <Text style={styles.emptyTitle}>Sin poses favoritas todavía</Text>
                        <Text style={styles.emptySubtext}>
                          Toca el corazón en cualquier pose para guardarla aquí y encontrarla al
                          instante.
                        </Text>
                        <Pressable
                          onPress={() => setFilterTab('ALL')}
                          accessibilityRole="button"
                          style={({ pressed }) => [styles.emptyResetBtn, pressed && styles.pressed]}
                        >
                          <Text style={styles.emptyResetText}>Explorar todas las poses</Text>
                        </Pressable>
                      </>
                    ) : (
                      <>
                        <SearchIcon size={24} color={colors.textSecondary} />
                        <Text style={styles.emptyTitle}>
                          Sin resultados para “{searchQuery.trim()}”
                        </Text>
                        <Text style={styles.emptySubtext}>
                          Prueba con una palabra clave rápida o busca en todas las categorías.
                        </Text>

                        <View style={styles.suggestionRow}>
                          {QUICK_SEARCH_SUGGESTIONS.map((term) => (
                            <Pressable
                              key={term}
                              onPress={() => {
                                setFilterTab('ALL');
                                setSearchQuery(term);
                              }}
                              accessibilityRole="button"
                              accessibilityLabel={`Buscar ${term}`}
                              style={({ pressed }) => [
                                styles.suggestionChip,
                                pressed && styles.pressed,
                              ]}
                            >
                              <Text style={styles.suggestionChipText}>{term}</Text>
                            </Pressable>
                          ))}
                        </View>

                        <View style={styles.emptyActionsRow}>
                          {hasActiveSearch ? (
                            <Pressable
                              onPress={() => setSearchQuery('')}
                              accessibilityRole="button"
                              style={({ pressed }) => [
                                styles.emptyResetBtn,
                                pressed && styles.pressed,
                              ]}
                            >
                              <Text style={styles.emptyResetText}>Limpiar búsqueda</Text>
                            </Pressable>
                          ) : null}

                          {filterTab !== 'ALL' ? (
                            <Pressable
                              onPress={() => setFilterTab('ALL')}
                              accessibilityRole="button"
                              style={({ pressed }) => [
                                styles.emptySecondaryBtn,
                                pressed && styles.pressed,
                              ]}
                            >
                              <Text style={styles.emptySecondaryText}>Buscar en todas</Text>
                            </Pressable>
                          ) : null}
                        </View>
                      </>
                    )}
                  </View>
                ) : (
                  <View style={styles.grid}>
                    {visibleGuides.map((guide) => {
                      const selected = activeGuide?.id === guide.id;
                      const isFav = FavoritePosesPolicy.isFavorite(favoritePoseIds, guide.id);

                      return (
                        <View
                          key={guide.id}
                          style={[styles.card, selected && styles.cardActive]}
                        >
                          <View style={styles.cardStage}>
                            <Pressable
                              onPress={() => setInspectedGuide(guide)}
                              accessibilityRole="button"
                              accessibilityState={{ selected }}
                              accessibilityLabel={`Ver pose ${guide.title}`}
                              style={({ pressed }) => [
                                styles.cardImagePressable,
                                pressed && styles.pressed,
                              ]}
                            >
                              <Image
                                source={POSE_OVERLAY_ASSETS[guide.overlayKey]}
                                style={styles.cardImage}
                                resizeMode="contain"
                              />
                            </Pressable>

                            <Pressable
                              onPress={() => onToggleFavoritePose(guide.id)}
                              accessibilityRole="button"
                              accessibilityState={{ selected: isFav }}
                              accessibilityLabel={
                                isFav
                                  ? `Quitar ${guide.title} de favoritas`
                                  : `Agregar ${guide.title} a favoritas`
                              }
                              style={({ pressed }) => [
                                styles.cardFavoriteBtn,
                                pressed && styles.pressed,
                              ]}
                            >
                              <HeartIcon
                                filled={isFav}
                                size={16}
                                color={isFav ? colors.accent : colors.textSecondary}
                              />
                            </Pressable>
                          </View>

                          <Pressable
                            onPress={() => setInspectedGuide(guide)}
                            style={({ pressed }) => [styles.cardFooter, pressed && styles.pressed]}
                          >
                            <Text
                              numberOfLines={2}
                              style={[styles.cardTitle, selected && styles.cardTitleActive]}
                            >
                              {guide.title}
                            </Text>
                          </Pressable>
                        </View>
                      );
                    })}
                  </View>
                )}
              </ScrollView>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(8, 9, 12, 0.90)',
    paddingTop: spacing.xl,
    justifyContent: 'flex-end',
  },
  sheet: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  headerTitleGroup: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  headerCount: {
    ...typography.monoMetric,
    fontSize: 12,
    color: colors.textSecondary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  headerIconBtn: {
    width: MIN_TOUCH_TARGET_DP,
    height: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.pill,
    backgroundColor: colors.floatingPillBg,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtn: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  closeText: {
    ...typography.caption,
    fontSize: 13,
    color: colors.accent,
  },
  searchFieldWrap: {
    minHeight: MIN_TOUCH_TARGET_DP,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  searchFieldFocused: {
    borderColor: colors.floatingPillActiveBorder,
  },
  searchInput: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET_DP,
    color: colors.textPrimary,
    ...typography.body,
    paddingVertical: spacing.xs,
  },
  clearSearchBtn: {
    width: MIN_TOUCH_TARGET_DP,
    height: MIN_TOUCH_TARGET_DP,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
  },
  categoryScroll: {
    flexGrow: 0,
  },
  categoryRow: {
    gap: spacing.xs,
    paddingRight: spacing.md,
  },
  categoryTab: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  categoryTabActive: {
    borderColor: colors.textPrimary,
    backgroundColor: colors.textPrimary,
  },
  categoryText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  categoryTextActive: {
    color: colors.textOnAccent,
    fontWeight: '600',
  },
  gridContainer: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  freeCameraRow: {
    minHeight: MIN_TOUCH_TARGET_DP,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  freeCameraLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  freeTitle: {
    ...typography.caption,
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  freeActiveTag: {
    ...typography.caption,
    color: colors.accent,
    fontWeight: '600',
  },
  emptyBox: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    borderRadius: radii.md,
    padding: spacing.xl,
    gap: spacing.sm,
    alignItems: 'center',
  },
  emptyTitle: {
    ...typography.section,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptySubtext: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  suggestionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  suggestionChip: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.floatingPillBg,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  suggestionChipText: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  emptyActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  emptyResetBtn: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyResetText: {
    ...typography.caption,
    color: colors.textOnAccent,
    fontWeight: '600',
  },
  emptySecondaryBtn: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptySecondaryText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  card: {
    width: '48.5%',
    backgroundColor: '#0C0E13',
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    borderRadius: radii.md,
    overflow: 'hidden',
  },
  cardActive: {
    borderColor: colors.accent,
  },
  cardStage: {
    height: 204,
    position: 'relative',
  },
  cardImagePressable: {
    flex: 1,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing.xs,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardFavoriteBtn: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    width: MIN_TOUCH_TARGET_DP,
    height: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.pill,
    backgroundColor: colors.floatingPillBg,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardFooter: {
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 50,
    justifyContent: 'center',
  },
  cardTitle: {
    ...typography.caption,
    fontSize: 13,
    lineHeight: 17,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  cardTitleActive: {
    color: colors.accent,
    fontWeight: '600',
  },
  detailView: {
    flex: 1,
    gap: spacing.md,
  },
  detailImageBox: {
    flex: 1,
    backgroundColor: '#0C0E13',
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    overflow: 'hidden',
    padding: spacing.md,
  },
  detailImage: {
    width: '100%',
    height: '100%',
  },
  cueCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  cueHeading: {
    ...typography.caption,
    color: colors.accent,
  },
  cueGap: {
    marginTop: spacing.sm,
  },
  cueBody: {
    ...typography.body,
    color: colors.textPrimary,
  },
  usePoseButton: {
    minHeight: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  usePoseButtonText: {
    ...typography.section,
    color: colors.textOnAccent,
  },
  pressed: {
    opacity: 0.82,
  },
});
