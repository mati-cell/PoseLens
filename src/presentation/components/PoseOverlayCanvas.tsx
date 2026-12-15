import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { PoseGuide } from '@domain/index';
import { colors, radii, spacing, typography } from '@presentation/theme/tokens';

export interface PoseOverlayCanvasProps {
  readonly guide: PoseGuide | null;
  readonly showGrid?: boolean;
}

export function PoseOverlayCanvas({
  guide,
  showGrid = true,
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

      {guide
        ? guide.landmarks.map((landmark) => (
            <View
              key={landmark.label}
              style={[
                styles.landmarkDot,
                {
                  left: `${landmark.x * 100}%`,
                  top: `${landmark.y * 100}%`,
                },
              ]}
            />
          ))
        : null}

      {guide ? (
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
  landmarkDot: {
    position: 'absolute',
    width: 12,
    height: 12,
    marginLeft: -6,
    marginTop: -6,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: colors.accent,
    backgroundColor: 'rgba(245, 166, 35, 0.28)',
  },
  hintPill: {
    position: 'absolute',
    bottom: spacing.lg,
    left: spacing.lg,
    right: spacing.lg,
    backgroundColor: 'rgba(11, 13, 18, 0.78)',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  hintTitle: {
    ...typography.caption,
    color: colors.accent,
    marginBottom: 2,
  },
  hintText: {
    ...typography.body,
    color: colors.textPrimary,
  },
});
