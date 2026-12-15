import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import type { PoseGuide } from '@domain/index';
import { POSE_OVERLAY_ASSETS } from '@presentation/assets/poseOverlays';
import { colors, radii, spacing, typography } from '@presentation/theme/tokens';

export interface PoseOverlayCanvasProps {
  readonly guide: PoseGuide | null;
  readonly showGrid?: boolean;
  readonly showOverlay?: boolean;
  readonly overlayOpacity?: number;
}

export function PoseOverlayCanvas({
  guide,
  showGrid = true,
  showOverlay = true,
  overlayOpacity = 0.42,
}: PoseOverlayCanvasProps): React.JSX.Element {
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
          style={[styles.overlayImage, { opacity: overlayOpacity }]}
          resizeMode="contain"
          accessibilityElementsHidden
        />
      ) : null}

      {guide && showOverlay ? (
        <View style={styles.hintPill}>
          <Text style={styles.hintTitle}>{guide.title}</Text>
          <Text style={styles.hintText}>{guide.framingHint}</Text>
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
    borderColor: 'rgba(244, 246, 250, 0.45)',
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
  hintPill: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    right: spacing.md,
    backgroundColor: 'rgba(11, 13, 18, 0.72)',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  hintTitle: {
    ...typography.caption,
    color: colors.accent,
  },
  hintText: {
    ...typography.caption,
    color: colors.textPrimary,
  },
});
