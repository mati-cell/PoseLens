import React, { useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  type CoachingFeedback,
  type PoseCategory,
  type PoseGuide,
  PoseNavigationPolicy,
} from '@domain/index';
import { POSE_OVERLAY_ASSETS } from '@presentation/assets/poseOverlays';
import { ChevronIcon } from '@presentation/components/StudioIcons';
import {
  colors,
  MIN_TOUCH_TARGET_DP,
  radii,
  spacing,
  typography,
} from '@presentation/theme/tokens';

const CATEGORY_SHORT_LABELS: Record<PoseCategory, string> = {
  STANDING: 'De pie',
  LEANING: 'Apoyado',
  SEATED: 'Sentado',
  WALKING: 'Caminando',
  MIRROR: 'Espejo',
  SELFIE: 'Selfie',
};

export interface PoseOverlayCanvasProps {
  readonly guide: PoseGuide | null;
  readonly showGrid?: boolean;
  readonly showOverlay?: boolean;
  readonly overlayOpacity?: number;
  readonly overlayMirrored?: boolean;
  readonly coachingFeedback?: CoachingFeedback | null;
  readonly isAnalyzing?: boolean;
  readonly coachError?: string | null;
  readonly liveCoachActive?: boolean;
  readonly onStepPose?: ((direction: 'PREV' | 'NEXT') => void) | undefined;
  readonly topRightReservation?: boolean;
}

export function PoseOverlayCanvas({
  guide,
  showGrid = true,
  showOverlay = true,
  overlayOpacity = 0.45,
  overlayMirrored = false,
  coachingFeedback = null,
  isAnalyzing = false,
  coachError = null,
  liveCoachActive = false,
  onStepPose,
  topRightReservation = false,
}: PoseOverlayCanvasProps): React.JSX.Element {
  const [cueExpanded, setCueExpanded] = useState(false);

  const showCoachHud = Boolean(coachError || coachingFeedback || liveCoachActive || isAnalyzing);
  const positionMeta = PoseNavigationPolicy.getCategoryPosition(guide);

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFillObject}>
      {showGrid ? (
        <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
          <View style={[styles.gridLineHorizontal, { top: '33.3%' }]} />
          <View style={[styles.gridLineHorizontal, { top: '66.6%' }]} />
          <View style={[styles.gridLineVertical, { left: '33.3%' }]} />
          <View style={[styles.gridLineVertical, { left: '66.6%' }]} />
        </View>
      ) : null}

      <View pointerEvents="none" style={[styles.cornerBracket, styles.topLeft]} />
      <View pointerEvents="none" style={[styles.cornerBracket, styles.topRight]} />
      <View pointerEvents="none" style={[styles.cornerBracket, styles.bottomLeft]} />
      <View pointerEvents="none" style={[styles.cornerBracket, styles.bottomRight]} />

      {guide && showOverlay ? (
        <Image
          source={POSE_OVERLAY_ASSETS[guide.overlayKey]}
          style={[
            styles.overlayImage,
            {
              opacity: overlayOpacity,
              transform: [{ scaleX: overlayMirrored ? -1 : 1 }],
            },
          ]}
          resizeMode="contain"
          accessibilityElementsHidden
        />
      ) : null}

      {showCoachHud ? (
        <View
          pointerEvents="none"
          style={[
            styles.topPill,
            topRightReservation && styles.topPillWithRightGap,
            styles.coachPill,
            coachError
              ? styles.hudPillError
              : coachingFeedback?.urgency === 'CAPTURE_NOW'
                ? styles.hudPillSuccess
                : null,
          ]}
        >
          <View style={styles.hudHeaderRow}>
            <Text style={styles.hudAccentLabel}>Coach IA</Text>
            {isAnalyzing ? <ActivityIndicator size="small" color={colors.accent} /> : null}
          </View>
          {coachError ? (
            <Text style={styles.hudErrorText}>{coachError}</Text>
          ) : coachingFeedback ? (
            <Text style={styles.hudInstruction}>{coachingFeedback.instruction}</Text>
          ) : (
            <Text style={styles.hudSubtleText}>Analizando encuadre…</Text>
          )}
        </View>
      ) : guide && showOverlay ? (
        <Pressable
          onPress={() => setCueExpanded((prev) => !prev)}
          accessibilityRole="button"
          accessibilityState={{ expanded: cueExpanded }}
          accessibilityLabel={`Indicaciones de pose ${guide.title}. Toca para ${cueExpanded ? 'contraer' : 'ver detalles'}`}
          style={({ pressed }) => [
            styles.topPill,
            topRightReservation && styles.topPillWithRightGap,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.hudHeaderRow}>
            <View style={styles.cueSummaryLeft}>
              <Text style={styles.hudAccentLabel}>
                {CATEGORY_SHORT_LABELS[guide.category]}
                {positionMeta ? ` ${positionMeta.position}/${positionMeta.total}` : ''}
              </Text>
              <Text style={styles.cueTitle} numberOfLines={1}>
                {guide.title}
              </Text>
              {overlayMirrored ? <Text style={styles.mirrorTag}>Espejada</Text> : null}
            </View>
            <ChevronIcon
              direction={cueExpanded ? 'up' : 'down'}
              size={16}
              color={colors.textSecondary}
            />
          </View>

          {cueExpanded ? (
            <View style={styles.expandedCueBody}>
              <Text style={styles.cueLine}>
                <Text style={styles.cueKey}>Pose: </Text>
                {guide.subjectCue}
              </Text>
              <Text style={styles.cueLine}>
                <Text style={styles.cueKey}>Cámara: </Text>
                {guide.photographerCue}
              </Text>
            </View>
          ) : null}
        </Pressable>
      ) : null}

      {guide && onStepPose ? (
        <>
          <Pressable
            onPress={() => onStepPose('PREV')}
            accessibilityRole="button"
            accessibilityLabel="Pose anterior en la categoría actual"
            style={({ pressed }) => [styles.stepArrowBtn, styles.stepArrowLeft, pressed && styles.pressed]}
          >
            <ChevronIcon direction="left" size={20} color={colors.textPrimary} />
          </Pressable>

          <Pressable
            onPress={() => onStepPose('NEXT')}
            accessibilityRole="button"
            accessibilityLabel="Siguiente pose en la categoría actual"
            style={({ pressed }) => [styles.stepArrowBtn, styles.stepArrowRight, pressed && styles.pressed]}
          >
            <ChevronIcon direction="right" size={20} color={colors.textPrimary} />
          </Pressable>
        </>
      ) : null}
    </View>
  );
}

const BRACKET_SIZE = 16;
const BRACKET_INSET = 12;

const styles = StyleSheet.create({
  gridLineHorizontal: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  gridLineVertical: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  cornerBracket: {
    position: 'absolute',
    width: BRACKET_SIZE,
    height: BRACKET_SIZE,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  topLeft: {
    top: BRACKET_INSET,
    left: BRACKET_INSET,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
  },
  topRight: {
    top: BRACKET_INSET,
    right: BRACKET_INSET,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
  },
  bottomLeft: {
    bottom: BRACKET_INSET,
    left: BRACKET_INSET,
    borderBottomWidth: 1.5,
    borderLeftWidth: 1.5,
  },
  bottomRight: {
    bottom: BRACKET_INSET,
    right: BRACKET_INSET,
    borderBottomWidth: 1.5,
    borderRightWidth: 1.5,
  },
  overlayImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  topPill: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    right: spacing.sm,
    minHeight: MIN_TOUCH_TARGET_DP,
    backgroundColor: colors.floatingPillBg,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    justifyContent: 'center',
  },
  topPillWithRightGap: {
    right: 64,
  },
  coachPill: {
    backgroundColor: colors.floatingPillStrongBg,
  },
  hudPillSuccess: {
    borderColor: colors.success,
  },
  hudPillError: {
    borderColor: colors.danger,
  },
  hudHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  cueSummaryLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  hudAccentLabel: {
    ...typography.monoMetric,
    fontSize: 11,
    color: colors.accent,
  },
  cueTitle: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
    flexShrink: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.45)',
    textShadowRadius: 2,
  },
  mirrorTag: {
    ...typography.caption,
    fontSize: 10,
    color: '#D5DBE6',
  },
  expandedCueBody: {
    marginTop: spacing.xs,
    paddingTop: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.floatingPillBorder,
    gap: 4,
  },
  cueLine: {
    ...typography.caption,
    color: '#D5DBE6',
    lineHeight: 17,
  },
  cueKey: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  hudInstruction: {
    ...typography.section,
    color: colors.textPrimary,
  },
  hudSubtleText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  hudErrorText: {
    ...typography.caption,
    color: colors.danger,
  },
  stepArrowBtn: {
    position: 'absolute',
    bottom: 72,
    width: MIN_TOUCH_TARGET_DP,
    height: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.pill,
    backgroundColor: colors.floatingPillBg,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepArrowLeft: {
    left: spacing.sm,
  },
  stepArrowRight: {
    right: spacing.sm,
  },
  pressed: {
    opacity: 0.78,
  },
});
