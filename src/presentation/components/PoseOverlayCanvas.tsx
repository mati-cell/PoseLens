import React from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import {
  type CoachingFeedback,
  DEFAULT_FREE_CAMERA_TARGET_ZONE,
  type PoseGuide,
  type StudioCaptureMode,
} from '@domain/index';
import { POSE_OVERLAY_ASSETS } from '@presentation/assets/poseOverlays';
import { colors, radii, spacing, typography } from '@presentation/theme/tokens';

export interface PoseOverlayCanvasProps {
  readonly captureMode: StudioCaptureMode;
  readonly guide: PoseGuide | null;
  readonly showGrid?: boolean;
  readonly showOverlay?: boolean;
  readonly overlayOpacity?: number;
  readonly coachingFeedback?: CoachingFeedback | null;
  readonly isAnalyzing?: boolean;
  readonly coachError?: string | null;
  readonly liveCoachActive?: boolean;
  readonly lastLatencyMs?: number | null;
}

export function PoseOverlayCanvas({
  captureMode,
  guide,
  showGrid = true,
  showOverlay = true,
  overlayOpacity = 0.42,
  coachingFeedback = null,
  isAnalyzing = false,
  coachError = null,
  liveCoachActive = false,
  lastLatencyMs = null,
}: PoseOverlayCanvasProps): React.JSX.Element {
  const targetBox = DEFAULT_FREE_CAMERA_TARGET_ZONE.box;
  const subjectZone = coachingFeedback?.framingZone;

  const targetColor =
    coachingFeedback?.urgency === 'CAPTURE_NOW'
      ? colors.success
      : coachingFeedback?.urgency === 'ADJUST'
        ? colors.accent
        : 'rgba(244, 246, 250, 0.45)';

  const freshnessLabel = isAnalyzing
    ? 'Evaluando…'
    : lastLatencyMs !== null
      ? `Actualizado · ${lastLatencyMs} ms`
      : liveCoachActive
        ? 'En vivo'
        : 'Listo';

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
      {showGrid ? (
        <View style={StyleSheet.absoluteFillObject}>
          <View style={[styles.gridLineHorizontal, { top: '33.3%' }]} />
          <View style={[styles.gridLineHorizontal, { top: '66.6%' }]} />
          <View style={[styles.gridLineVertical, { left: '33.3%' }]} />
          <View style={[styles.gridLineVertical, { left: '66.6%' }]} />
          <View style={styles.centerCrosshairH} />
          <View style={styles.centerCrosshairV} />
        </View>
      ) : null}

      {/* Normalized TARGET_GUIDE framing zone */}
      <View
        style={[
          styles.targetZone,
          {
            left: `${targetBox.x * 100}%`,
            top: `${targetBox.y * 100}%`,
            width: `${targetBox.width * 100}%`,
            height: `${targetBox.height * 100}%`,
            borderColor: targetColor,
          },
        ]}
      >
        <Text style={[styles.zoneBadge, { color: targetColor }]}>Guía de encuadre</Text>
      </View>

      {/* Normalized SUBJECT_ESTIMATE region (only when detected) */}
      {subjectZone ? (
        <View
          style={[
            styles.subjectZone,
            {
              left: `${subjectZone.box.x * 100}%`,
              top: `${subjectZone.box.y * 100}%`,
              width: `${subjectZone.box.width * 100}%`,
              height: `${subjectZone.box.height * 100}%`,
            },
          ]}
        >
          <Text style={styles.subjectBadge}>Sujeto</Text>
        </View>
      ) : null}

      {/* Optional catalog silhouette ONLY in POSE_GUIDE mode */}
      {captureMode === 'POSE_GUIDE' && guide && showOverlay ? (
        <Image
          source={POSE_OVERLAY_ASSETS[guide.overlayKey]}
          style={[styles.overlayImage, { opacity: overlayOpacity }]}
          resizeMode="contain"
          accessibilityElementsHidden
        />
      ) : null}

      {/* Top HUD: Short actionable cue + freshness status */}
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
          <Text style={styles.hudModeLabel}>
            {captureMode === 'FREE_CAMERA' ? 'Cámara libre' : guide?.title ?? 'Guía'}
          </Text>
          <View style={styles.freshnessRow}>
            {isAnalyzing ? <ActivityIndicator size="small" color={colors.accent} /> : null}
            <Text style={styles.freshnessText}>{freshnessLabel}</Text>
          </View>
        </View>

        {coachError ? (
          <Text style={styles.hudErrorText}>{coachError}</Text>
        ) : coachingFeedback ? (
          <Text style={styles.hudInstruction}>{coachingFeedback.instruction}</Text>
        ) : (
          <Text style={styles.hudSubtleText}>
            {captureMode === 'FREE_CAMERA'
              ? 'Activa "En vivo" o toca "Analizar" para recibir indicaciones.'
              : guide?.framingHint ?? ''}
          </Text>
        )}
      </View>
    </View>
  );
}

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
  centerCrosshairH: {
    position: 'absolute',
    top: '50%',
    left: '48%',
    width: '4%',
    height: 1,
    backgroundColor: 'rgba(245, 166, 35, 0.45)',
  },
  centerCrosshairV: {
    position: 'absolute',
    left: '50%',
    top: '48.5%',
    width: 1,
    height: '3%',
    backgroundColor: 'rgba(245, 166, 35, 0.45)',
  },
  targetZone: {
    position: 'absolute',
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    padding: spacing.xs,
  },
  zoneBadge: {
    ...typography.caption,
    fontSize: 10,
  },
  subjectZone: {
    position: 'absolute',
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.success,
    backgroundColor: 'rgba(46, 196, 182, 0.06)',
    padding: spacing.xs,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
  },
  subjectBadge: {
    ...typography.caption,
    fontSize: 10,
    color: colors.success,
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
    backgroundColor: 'rgba(11, 13, 18, 0.84)',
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
  hudModeLabel: {
    ...typography.caption,
    color: colors.accent,
  },
  freshnessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  freshnessText: {
    ...typography.caption,
    fontSize: 11,
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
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
