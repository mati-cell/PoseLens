import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';

const GRID_LINE_COLOR = 'rgba(255, 255, 255, 0.28)';
const GRID_FADE_MS = 160;
const THIRD_POSITIONS = ['33.333%', '66.667%'] as const;

export interface CompositionGridOverlayProps {
  readonly visible: boolean;
}

export const CompositionGridOverlay = React.memo(function CompositionGridOverlay({
  visible,
}: CompositionGridOverlayProps): React.JSX.Element {
  const opacityAnim = useRef(new Animated.Value(visible ? 1 : 0)).current;
  const reduceMotionRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) {
        reduceMotionRef.current = enabled;
      }
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      reduceMotionRef.current = enabled;
    });
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);

  useEffect(() => {
    if (reduceMotionRef.current) {
      opacityAnim.setValue(visible ? 1 : 0);
      return;
    }

    Animated.timing(opacityAnim, {
      toValue: visible ? 1 : 0,
      duration: GRID_FADE_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [opacityAnim, visible]);

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.container, { opacity: opacityAnim }]}
    >
      {THIRD_POSITIONS.map((position) => (
        <View key={`h-${position}`} style={[styles.horizontalLine, { top: position }]} />
      ))}
      {THIRD_POSITIONS.map((position) => (
        <View key={`v-${position}`} style={[styles.verticalLine, { left: position }]} />
      ))}
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
  },
  horizontalLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: GRID_LINE_COLOR,
  },
  verticalLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: StyleSheet.hairlineWidth,
    backgroundColor: GRID_LINE_COLOR,
  },
});
