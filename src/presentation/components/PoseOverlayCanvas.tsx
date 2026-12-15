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
