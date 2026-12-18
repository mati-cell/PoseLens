import React from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import type { CoachingFeedback, PoseGuide } from '@domain/index';
import { POSE_OVERLAY_ASSETS } from '@presentation/assets/poseOverlays';
import { colors, radii, spacing, typography } from '@presentation/theme/tokens';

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
}: PoseOverlayCanvasProps): React.JSX.Element {
  const showCoachHud = Boolean(coachError || coachingFeedback || liveCoachActive || isAnalyzing);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
      {showGrid ? (
        <View style={StyleSheet.absoluteFillObject}>
          <View style={[styles.gridLineHorizontal, { top: '33.3%' }]} />
          <View style={[styles.gridLineHorizontal, { top: '66.6%' }]} />
          <View style={[styles.gridLineVertical, { left: '33.3%' }]} />
          <View style={[styles.gridLineVertical, { left: '66.6%' }]} />
        </View>
      ) : null}

      <View style={[styles.cornerBracket, styles.topLeft]} />
      <View style={[styles.cornerBracket, styles.topRight]} />
      <View style={[styles.cornerBracket, styles.bottomLeft]} />
      <View style={[styles.cornerBracket, styles.bottomRight]} />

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
          style={[
            styles.hudPill,
            coachError
              ? styles.hudPillError
              : coachingFeedback?.urgency === 'CAPTURE_NOW'
                ? styles.hudPillSuccess
                : null,
          ]}
        >
          <View style={styles.hudHeaderRow}>
            <Text style={styles.hudLabel}>Coach IA</Text>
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
        <View style={styles.hudPill}>
          <View style={styles.hudHeaderRow}>
            <Text style={styles.hudLabel}>{guide.title}</Text>
            {overlayMirrored ? <Text style={styles.mirrorBadge}>Espejada</Text> : null}
          </View>
          <Text style={styles.hudSubtleText} numberOfLines={2}>
            {guide.photographerCue}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const BRACKET_SIZE = 18;
const BRACKET_INSET = 14;

const styles = StyleSheet.create({
  gridLineHorizontal: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(244, 246, 250, 0.14)',
  },
  gridLineVertical: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(244, 246, 250, 0.14)',
  },
  cornerBracket: {
    position: 'absolute',
    width: BRACKET_SIZE,
    height: BRACKET_SIZE,
    borderColor: 'rgba(244, 246, 250, 0.4)',
  },
  topLeft: {
    top: BRACKET_INSET,
    left: BRACKET_INSET,
    borderTopWidth: 2,
    borderLeftWidth: 2,
  },
  topRight: {
    top: BRACKET_INSET,
    right: BRACKET_INSET,
    borderTopWidth: 2,
    borderRightWidth: 2,
  },
  bottomLeft: {
    bottom: BRACKET_INSET,
    left: BRACKET_INSET,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
  },
  bottomRight: {
    bottom: BRACKET_INSET,
    right: BRACKET_INSET,
    borderBottomWidth: 2,
    borderRightWidth: 2,
  },
  overlayImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  hudPill: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.md,
    right: spacing.md,
    backgroundColor: 'rgba(11, 13, 18, 0.78)',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    gap: 2,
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
    gap: spacing.sm,
  },
  hudLabel: {
    ...typography.caption,
    color: colors.accent,
  },
  mirrorBadge: {
    ...typography.caption,
    fontSize: 11,
    color: colors.textSecondary,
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
});
