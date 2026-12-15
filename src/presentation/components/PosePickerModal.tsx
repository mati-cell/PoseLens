import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type PoseCategory, type PoseGuide, PoseGuideCatalog } from '@domain/index';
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
  onSelectGuide,
  onClose,
}: PosePickerModalProps): React.JSX.Element {
  const [category, setCategory] = useState<'ALL' | PoseCategory>('ALL');
  const allGuides = useMemo(() => PoseGuideCatalog.getAll(), []);
  const visibleGuides = useMemo(
    () => (category === 'ALL' ? allGuides : PoseGuideCatalog.getByCategory(category)),
    [allGuides, category],
  );

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Guías de pose</Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
            >
              <Text style={styles.closeText}>Listo</Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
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

          <ScrollView contentContainerStyle={styles.guideList} showsVerticalScrollIndicator={false}>
            <Pressable
              onPress={() => {
                onSelectGuide(null);
                onClose();
              }}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.guideItem,
                activeGuide === null && styles.guideItemActive,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.guideTitle}>Sin guía (cámara libre)</Text>
              <Text style={styles.guideHint}>Solo cuadrícula de tercios y coaching en vivo.</Text>
            </Pressable>

            {visibleGuides.map((guide) => {
              const selected = activeGuide?.id === guide.id;
              return (
                <Pressable
                  key={guide.id}
                  onPress={() => {
                    onSelectGuide(guide);
                    onClose();
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={({ pressed }) => [
                    styles.guideItem,
                    selected && styles.guideItemActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[styles.guideTitle, selected && styles.guideTitleActive]}>
                    {guide.title}
                  </Text>
                  <Text style={styles.guideHint}>{guide.framingHint}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(11, 13, 18, 0.84)',
    padding: spacing.lg,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '78%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.lg,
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
  categoryRow: {
    gap: spacing.xs,
    paddingBottom: spacing.xs,
  },
  categoryTab: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceElevated,
    justifyContent: 'center',
  },
  categoryTabActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  categoryText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  categoryTextActive: {
    color: colors.textOnAccent,
  },
  guideList: {
    gap: spacing.sm,
  },
  guideItem: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: 4,
  },
  guideItemActive: {
    borderColor: colors.accent,
  },
  guideTitle: {
    ...typography.section,
    color: colors.textPrimary,
  },
  guideTitleActive: {
    color: colors.accent,
  },
  guideHint: {
    ...typography.body,
    color: colors.textSecondary,
  },
  pressed: {
    opacity: 0.85,
  },
});
