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
  type PoseCategory,
  type PoseGuide,
  type PoseGuideId,
  PoseGuideCatalog,
} from '@domain/index';
import { POSE_OVERLAY_ASSETS } from '@presentation/assets/poseOverlays';
import { HeartIcon } from '@presentation/components/StudioIcons';
import {
  colors,
  MIN_TOUCH_TARGET_DP,
  radii,
  spacing,
  typography,
} from '@presentation/theme/tokens';

type PickerFilterTab = 'ALL' | 'FAVORITES' | PoseCategory;

export interface PosePickerModalProps {
  readonly visible: boolean;
  readonly activeGuide: PoseGuide | null;
  readonly favoritePoseIds: readonly PoseGuideId[];
  readonly onToggleFavoritePose: (poseId: PoseGuideId) => void;
  readonly onSelectGuide: (guide: PoseGuide | null) => void;
  readonly onClose: () => void;
}

const FILTER_TABS: readonly { readonly id: PickerFilterTab; readonly label: string }[] = [
  { id: 'ALL', label: 'Todas' },
  { id: 'FAVORITES', label: 'Favoritas' },
  { id: 'PORTRAIT', label: 'Retrato' },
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
  const [filterTab, setFilterTab] = useState<PickerFilterTab>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectedGuide, setInspectedGuide] = useState<PoseGuide | null>(null);

  const allGuides = useMemo(() => PoseGuideCatalog.getAll(), []);
  const visibleGuides = useMemo(() => {
    let baseList: readonly PoseGuide[];
    if (filterTab === 'ALL') {
      baseList = allGuides;
    } else if (filterTab === 'FAVORITES') {
      baseList = allGuides.filter((guide) =>
        FavoritePosesPolicy.isFavorite(favoritePoseIds, guide.id),
      );
    } else {
      baseList = PoseGuideCatalog.getByCategory(filterTab);
    }

    const normalizedQuery = searchQuery.trim().toLowerCase();
    if (normalizedQuery.length === 0) {
      return baseList;
    }

    return baseList.filter(
      (guide) =>
        guide.title.toLowerCase().includes(normalizedQuery) ||
        guide.subjectCue.toLowerCase().includes(normalizedQuery) ||
        guide.photographerCue.toLowerCase().includes(normalizedQuery),
    );
  }, [allGuides, favoritePoseIds, filterTab, searchQuery]);

  const handleClose = (): void => {
    setInspectedGuide(null);
    onClose();
  };

  const inspectedIsFavorite = inspectedGuide
    ? FavoritePosesPolicy.isFavorite(favoritePoseIds, inspectedGuide.id)
    : false;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title} numberOfLines={1}>
              {inspectedGuide ? inspectedGuide.title : 'Catálogo de poses'}
            </Text>

            <View style={styles.headerActions}>
              {inspectedGuide ? (
                <Pressable
                  onPress={() => onToggleFavoritePose(inspectedGuide.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: inspectedIsFavorite }}
                  accessibilityLabel={
                    inspectedIsFavorite ? 'Quitar pose de favoritas' : 'Guardar pose en favoritas'
                  }
                  style={({ pressed }) => [styles.headerHeartBtn, pressed && styles.pressed]}
                >
                  <HeartIcon
                    filled={inspectedIsFavorite}
                    size={20}
                    color={inspectedIsFavorite ? colors.accent : colors.textSecondary}
                  />
                </Pressable>
              ) : null}

              <Pressable
                onPress={inspectedGuide ? () => setInspectedGuide(null) : handleClose}
                accessibilityRole="button"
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
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Buscar pose (ej. retrato, bolsillo, espejo, selfie…)"
                placeholderTextColor={colors.textSecondary}
                style={styles.searchInput}
                accessibilityLabel="Buscar pose"
              />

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
                showsVerticalScrollIndicator={false}
              >
                <Pressable
                  onPress={() => {
                    onSelectGuide(null);
                    onClose();
                  }}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.freeCameraRow,
                    activeGuide === null && styles.cardActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.cardTitle}>Sin overlay (cámara limpia)</Text>
                  <Text style={styles.freeSubtext}>Solo grilla y disparo</Text>
                </Pressable>

                {visibleGuides.length === 0 ? (
                  <View style={styles.emptyBox}>
                    <Text style={styles.emptyTitle}>
                      {filterTab === 'FAVORITES'
                        ? 'Aún no guardaste poses favoritas'
                        : 'Sin resultados para tu búsqueda'}
                    </Text>
                    <Text style={styles.emptySubtext}>
                      {filterTab === 'FAVORITES'
                        ? 'Toca el corazón en cualquier pose del catálogo para tenerla siempre a mano.'
                        : 'Prueba otra palabra clave o cambia de categoría.'}
                    </Text>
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
                          <View style={styles.cardImageWrap}>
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
                                size={17}
                                color={isFav ? colors.accent : colors.textSecondary}
                              />
                            </Pressable>
                          </View>

                          <Pressable
                            onPress={() => setInspectedGuide(guide)}
                            style={({ pressed }) => pressed && styles.pressed}
                          >
                            <Text style={[styles.cardTitle, selected && styles.cardTitleActive]}>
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
    backgroundColor: 'rgba(8, 9, 12, 0.88)',
    paddingTop: spacing.xxl,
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  headerHeartBtn: {
    width: MIN_TOUCH_TARGET_DP,
    height: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.pill,
    backgroundColor: colors.floatingPillBg,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
    flex: 1,
  },
  closeBtn: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  closeText: {
    ...typography.caption,
    color: colors.accent,
  },
  searchInput: {
    minHeight: MIN_TOUCH_TARGET_DP,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    color: colors.textPrimary,
    ...typography.body,
  },
  categoryScroll: {
    flexGrow: 0,
  },
  categoryRow: {
    gap: spacing.xs,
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
  freeSubtext: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  emptyBox: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    borderRadius: radii.md,
    padding: spacing.lg,
    gap: spacing.xs,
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  card: {
    width: '48.5%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    borderRadius: radii.md,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  cardActive: {
    borderColor: colors.accent,
  },
  cardImageWrap: {
    height: 175,
    backgroundColor: '#050608',
    borderRadius: radii.sm,
    overflow: 'hidden',
    position: 'relative',
  },
  cardImagePressable: {
    flex: 1,
    padding: spacing.xs,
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
  cardTitle: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  cardTitleActive: {
    color: colors.accent,
  },
  detailView: {
    flex: 1,
    gap: spacing.md,
  },
  detailImageBox: {
    flex: 1,
    backgroundColor: '#050608',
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
    minHeight: MIN_TOUCH_TARGET_DP,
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
