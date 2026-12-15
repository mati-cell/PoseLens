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
  type PoseCategory,
  type PoseGuide,
  PoseGuideCatalog,
  type PoseSubjectGender,
} from '@domain/index';
import { POSE_OVERLAY_ASSETS } from '@presentation/assets/poseOverlays';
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
  readonly subjectGender: PoseSubjectGender;
  readonly onChangeSubjectGender: (gender: PoseSubjectGender) => void;
  readonly onSelectGuide: (guide: PoseGuide | null) => void;
  readonly onClose: () => void;
}

const POSE_CATEGORIES: readonly { readonly id: 'ALL' | PoseCategory; readonly label: string }[] = [
  { id: 'ALL', label: 'Todas' },
  { id: 'PORTRAIT', label: 'Retrato' },
  { id: 'SELFIE', label: 'Selfie' },
  { id: 'MIRROR', label: 'Espejo' },
  { id: 'SEATED', label: 'Sentado' },
  { id: 'SOLO', label: 'Solo' },
  { id: 'COUPLE', label: 'Dúo' },
];

export function PosePickerModal({
  visible,
  activeGuide,
  subjectGender,
  onChangeSubjectGender,
  onSelectGuide,
  onClose,
}: PosePickerModalProps): React.JSX.Element {
  const [category, setCategory] = useState<'ALL' | PoseCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectedGuide, setInspectedGuide] = useState<PoseGuide | null>(null);

  const genderGuides = useMemo(
    () => PoseGuideCatalog.getByGender(subjectGender),
    [subjectGender],
  );
  const visibleGuides = useMemo(() => {
    const byCategory =
      category === 'ALL'
        ? genderGuides
        : genderGuides.filter((guide) => guide.category === category);
    const q = searchQuery.trim().toLowerCase();
    if (q.length === 0) {
      return byCategory;
    }
    return byCategory.filter(
      (g) =>
        g.title.toLowerCase().includes(q) || g.framingHint.toLowerCase().includes(q),
    );
  }, [category, genderGuides, searchQuery]);

  const handleClose = (): void => {
    setInspectedGuide(null);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {inspectedGuide ? inspectedGuide.title : 'Elige una pose'}
            </Text>
            <Pressable
              onPress={inspectedGuide ? () => setInspectedGuide(null) : handleClose}
              accessibilityRole="button"
              style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
            >
              <Text style={styles.closeText}>{inspectedGuide ? 'Volver' : 'Cerrar'}</Text>
            </Pressable>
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
              <Text style={styles.detailHint}>{inspectedGuide.framingHint}</Text>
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
              <View style={styles.genderRow}>
                {(['MALE', 'FEMALE'] as const).map((g) => {
                  const selected = subjectGender === g;
                  return (
                    <Pressable
                      key={g}
                      onPress={() => onChangeSubjectGender(g)}
                      accessibilityRole="tab"
                      accessibilityState={{ selected }}
                      style={({ pressed }) => [
                        styles.genderBtn,
                        selected && styles.genderBtnActive,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={[styles.genderText, selected && styles.genderTextActive]}>
                        {g === 'MALE' ? 'Hombre' : 'Mujer'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Describe tu toma…"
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
                {POSE_CATEGORIES.map((cat) => {
                  const selected = category === cat.id;
                  return (
                    <Pressable
                      key={cat.id}
                      onPress={() => setCategory(cat.id)}
                      accessibilityRole="tab"
                      accessibilityState={{ selected }}
                      style={({ pressed }) => [
                        styles.categoryTab,
                        selected && styles.categoryTabActive,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={[styles.categoryText, selected && styles.categoryTextActive]}>
                        {cat.label}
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
                  <Text style={styles.cardTitle}>Sin guía (cámara libre)</Text>
                  <Text style={styles.freeSubtext}>Solo cuadrícula y coach AI</Text>
                </Pressable>

                <View style={styles.grid}>
                  {visibleGuides.length === 0 ? (
                    <Text style={styles.freeSubtext}>
                      Próximamente: poses con vestimenta uniforme para esta selección.
                    </Text>
                  ) : (
                    visibleGuides.map((guide) => {
                      const selected = activeGuide?.id === guide.id;
                      return (
                        <Pressable
                          key={guide.id}
                          onPress={() => setInspectedGuide(guide)}
                          accessibilityRole="button"
                          accessibilityState={{ selected }}
                          style={({ pressed }) => [
                            styles.card,
                            selected && styles.cardActive,
                            pressed && styles.pressed,
                          ]}
                        >
                          <View style={styles.cardImageWrap}>
                            <Image
                              source={POSE_OVERLAY_ASSETS[guide.overlayKey]}
                              style={styles.cardImage}
                              resizeMode="contain"
                            />
                          </View>
                          <Text style={[styles.cardTitle, selected && styles.cardTitleActive]}>
                            {guide.title}
                          </Text>
                        </Pressable>
                      );
                    })
                  )}
                </View>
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
    backgroundColor: 'rgba(11, 13, 18, 0.88)',
    paddingTop: spacing.xxl,
    justifyContent: 'flex-end',
  },
  sheet: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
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
  genderRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  genderBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  genderBtnActive: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceElevated,
  },
  genderText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  genderTextActive: {
    color: colors.accent,
  },
  searchInput: {
    minHeight: MIN_TOUCH_TARGET_DP,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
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
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  categoryTabActive: {
    borderColor: colors.accent,
    backgroundColor: colors.textPrimary,
  },
  categoryText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  categoryTextActive: {
    color: colors.textOnAccent,
  },
  gridContainer: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  freeCameraRow: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    padding: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  freeSubtext: {
    ...typography.caption,
    color: colors.textSecondary,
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
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  cardActive: {
    borderColor: colors.accent,
  },
  cardImageWrap: {
    height: 170,
    backgroundColor: '#07080B',
    borderRadius: radii.sm,
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: '100%',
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
    backgroundColor: '#07080B',
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    overflow: 'hidden',
    padding: spacing.md,
  },
  detailImage: {
    width: '100%',
    height: '100%',
  },
  detailHint: {
    ...typography.body,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  usePoseButton: {
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  usePoseButtonText: {
    ...typography.section,
    color: colors.textOnAccent,
  },
  pressed: {
    opacity: 0.85,
  },
});
