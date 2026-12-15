import React, { useMemo } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import {
  type CoachingDirection,
  CoachingDirectionPolicy,
  type CoachingFeedback,
  type PoseGuide,
} from '@domain/index';
import { POSE_OVERLAY_ASSETS } from '@presentation/assets/poseOverlays';
import { colors, radii, spacing, typography } from '@presentation/theme/tokens';

export interface PoseOverlayCanvasProps {
  readonly guide: PoseGuide | null;
  readonly showGrid?: boolean;
  readonly showOverlay?: boolean;
  readonly overlayOpacity?: number;
  readonly coachingFeedback?: CoachingFeedback | null;
  readonly isAnalyzing?: boolean;
  readonly coachError?: string | null;
  readonly liveCoachActive?: boolean;
}

const DIRECTION_ARROWS: Record<CoachingDirection, string> = {
  LEFT: '← ',
  RIGHT: '→ ',
  UP: '↑ ',
  DOWN: '↓ ',
  CLOSER: '+ ',
  NONE: '',
};

function resolveZoneShift(direction: CoachingDirection): {
  readonly translateX: number;
  readonly translateY: number;
  readonly scale: number;
} {
  if (direction === 'LEFT') return { translateX: -14, translateY: 0, scale: 1 };
  if (direction === 'RIGHT') return { translateX: 14, translateY: 0, scale: 1 };
  if (direction === 'UP') return { translateX: 0, translateY: -12, scale: 1 };
  if (direction === 'DOWN') return { translateX: 0, translateY: 12, scale: 1 };
  if (direction === 'CLOSER') return { translateX: 0, translateY: 0, scale: 0.92 };
  return { translateX: 0, translateY: 0, scale: 1 };
}

export function PoseOverlayCanvas({
  guide,
  showGrid = true,
  showOverlay = true,
  overlayOpacity = 0.42,
  coachingFeedback = null,
  isAnalyzing = false,
  coachError = null,
  liveCoachActive = false,
}: PoseOverlayCanvasProps): React.JSX.Element {
  const direction = useMemo(
    () =>
      coachingFeedback
        ? CoachingDirectionPolicy.inferDirection(coachingFeedback.instruction)
        : 'NONE',
    [coachingFeedback],
  );

  const zoneShift = useMemo(() => resolveZoneShift(direction), [direction]);
  const zoneColor =
    coachingFeedback?.urgency === 'CAPTURE_NOW'
      ? colors.success
      : coachingFeedback?.urgency === 'ADJUST'
        ? colors.accent
        : 'rgba(244, 246, 250, 0.42)';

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

      {/* Dynamic Movable Framing Zone */}
      <View
        style={[
          styles.targetZone,
          {
            borderColor: zoneColor,
            transform: [
              { translateX: zoneShift.translateX },
              { translateY: zoneShift.translateY },
              { scale: zoneShift.scale },
            ],
          },
        ]}
      />

      {guide && showOverlay ? (
        <Image
          source={POSE_OVERLAY_ASSETS[guide.overlayKey]}
          style={[styles.overlayImage, { opacity: overlayOpacity }]}
          resizeMode="contain"
          accessibilityElementsHidden
        />
      ) : null}

      {/* Floating Head-Top Live Coaching HUD */}
      {coachError ? (
        <View style={styles.hudPillError}>
          <Text style={styles.hudErrorText}>{coachError}</Text>
        </View>
      ) : coachingFeedback ? (
        <View
          style={[
            styles.hudPill,
            coachingFeedback.urgency === 'CAPTURE_NOW' && styles.hudPillSuccess,
          ]}
        >
          <Text style={styles.hudInstruction}>
            {DIRECTION_ARROWS[direction]}
            {coachingFeedback.instruction}
          </Text>
          {coachingFeedback.cameraAdjustment?.lightingNote ? (
            <Text style={styles.hudLightingNote}>
              {coachingFeedback.cameraAdjustment.lightingNote}
            </Text>
          ) : null}
        </View>
      ) : liveCoachActive || isAnalyzing ? (
        <View style={styles.hudPill}>
          <View style={styles.analyzingRow}>
            <ActivityIndicator size="small" color={colors.accent} />
            <Text style={styles.hudSubtleText}>Leyendo postura y luz…</Text>
          </View>
        </View>
      ) : guide && showOverlay ? (
        <View style={styles.hudPill}>
          <Text style={styles.hudTitle}>{guide.title}</Text>
          <Text style={styles.hudSubtleText}>{guide.framingHint}</Text>
        </View>
      ) : null}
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
  targetZone: {
    position: 'absolute',
    top: '14%',
    bottom: '16%',
    left: '14%',
    right: '14%',
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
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
    backgroundColor: 'rgba(11, 13, 18, 0.82)',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    alignItems: 'center',
  },
  hudPillSuccess: {
    borderColor: colors.success,
  },
  hudPillError: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.md,
    right: spacing.md,
    backgroundColor: 'rgba(11, 13, 18, 0.88)',
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    alignItems: 'center',
  },
  analyzingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  hudTitle: {
    ...typography.caption,
    color: colors.accent,
  },
  hudInstruction: {
    ...typography.section,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  hudLightingNote: {
    ...typography.caption,
    color: colors.success,
    textAlign: 'center',
  },
  hudSubtleText: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  hudErrorText: {
    ...typography.caption,
    color: colors.danger,
    textAlign: 'center',
  },
});
