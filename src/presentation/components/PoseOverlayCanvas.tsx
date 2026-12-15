import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Ellipse, Line, Path } from 'react-native-svg';
import type { PoseGuide } from '@domain/index';
import { colors, radii, spacing, typography } from '@presentation/theme/tokens';

export interface PoseOverlayCanvasProps {
  readonly guide: PoseGuide | null;
  readonly showGrid?: boolean;
}

interface SilhouetteFigureProps {
  readonly headX: number;
  readonly headY: number;
  readonly shoulderSpan: number;
  readonly tiltOffset?: number;
}

function SilhouetteFigure({
  headX,
  headY,
  shoulderSpan,
  tiltOffset = 0,
}: SilhouetteFigureProps): React.JSX.Element {
  const halfSpan = shoulderSpan / 2;
  const shoulderY = headY + 16;
  const torsoBottomY = Math.min(96, shoulderY + 34);
  const leftX = headX - halfSpan;
  const rightX = headX + halfSpan;

  const torsoPath = [
    `M ${leftX} ${torsoBottomY}`,
    `C ${leftX} ${shoulderY + 4}, ${headX - 8} ${shoulderY}, ${headX - 4.5} ${shoulderY - 3}`,
    `L ${headX + 4.5} ${shoulderY - 3}`,
    `C ${headX + 8} ${shoulderY}, ${rightX} ${shoulderY + 4}, ${rightX} ${torsoBottomY}`,
  ].join(' ');

  return (
    <>
      <Ellipse
        cx={headX + tiltOffset}
        cy={headY}
        rx={7.2}
        ry={9.5}
        stroke="rgba(245, 166, 35, 0.78)"
        strokeWidth="1.2"
        fill="rgba(245, 166, 35, 0.08)"
      />
      <Line
        x1={headX + tiltOffset - 4.5}
        y1={headY - 1}
        x2={headX + tiltOffset + 4.5}
        y2={headY - 1}
        stroke="rgba(244, 246, 250, 0.42)"
        strokeWidth="0.6"
      />
      <Path
        d={torsoPath}
        stroke="rgba(245, 166, 35, 0.78)"
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="rgba(245, 166, 35, 0.06)"
      />
    </>
  );
}

export function PoseOverlayCanvas({
  guide,
  showGrid = true,
}: PoseOverlayCanvasProps): React.JSX.Element {
  const figures = useMemo(() => {
    if (!guide) {
      return [];
    }

    if (guide.category === 'COUPLE') {
      return [
        { key: 'a', headX: 37, headY: 32, shoulderSpan: 26, tiltOffset: 1 },
        { key: 'b', headX: 63, headY: 34, shoulderSpan: 26, tiltOffset: -1 },
      ];
    }

    const headLandmark =
      guide.landmarks.find((lm) =>
        ['eye-line', 'head', 'crown'].includes(lm.label),
      ) ?? guide.landmarks[0];

    const headX = (headLandmark?.x ?? 0.5) * 100;
    const headY = (headLandmark?.y ?? 0.32) * 100;
    const shoulderSpan = guide.category === 'PORTRAIT' || guide.category === 'SELFIE' ? 42 : 34;
    const tiltOffset = guide.id.includes('angle') || guide.id.includes('shoulder') ? -1.5 : 0;

    return [{ key: 'single', headX, headY, shoulderSpan, tiltOffset }];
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
          {figures.map((fig) => (
            <SilhouetteFigure
              key={fig.key}
              headX={fig.headX}
              headY={fig.headY}
              shoulderSpan={fig.shoulderSpan}
              tiltOffset={fig.tiltOffset}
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
    bottom: spacing.sm,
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
