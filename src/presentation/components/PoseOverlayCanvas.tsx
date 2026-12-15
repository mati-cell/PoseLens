import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import type { PoseGuide, PoseLandmark } from '@domain/index';
import { colors, radii, spacing, typography } from '@presentation/theme/tokens';

export interface PoseOverlayCanvasProps {
  readonly guide: PoseGuide | null;
  readonly showGrid?: boolean;
}

export function PoseOverlayCanvas({
  guide,
  showGrid = true,
}: PoseOverlayCanvasProps): React.JSX.Element {
  const landmarkMap = useMemo(() => {
    const map = new Map<string, PoseLandmark>();
    if (!guide) {
      return map;
    }
    for (const lm of guide.landmarks) {
      map.set(lm.label, lm);
    }
    return map;
  }, [guide]);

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

      {guide ? (
        <Svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={StyleSheet.absoluteFillObject}
        >
          {guide.connections?.map(([fromLabel, toLabel]) => {
            const from = landmarkMap.get(fromLabel);
            const to = landmarkMap.get(toLabel);
            if (!from || !to) {
              return null;
            }
            return (
              <Line
                key={`${fromLabel}-${toLabel}`}
                x1={from.x * 100}
                y1={from.y * 100}
                x2={to.x * 100}
                y2={to.y * 100}
                stroke="rgba(245, 166, 35, 0.68)"
                strokeWidth="0.9"
                strokeDasharray="2.5, 2"
                strokeLinecap="round"
              />
            );
          })}

          {guide.landmarks.map((landmark) => (
            <Circle
              key={landmark.label}
              cx={landmark.x * 100}
              cy={landmark.y * 100}
              r="1.9"
              stroke={colors.accent}
              strokeWidth="0.8"
              fill="rgba(245, 166, 35, 0.28)"
            />
          ))}
        </Svg>
      ) : null}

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
