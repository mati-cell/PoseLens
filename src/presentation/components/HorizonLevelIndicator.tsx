import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';
import type { HorizonLevelState } from '@domain/index';
import { colors } from '@presentation/theme/tokens';

const ROTATION_ANIMATION_MS = 95;
const VISIBILITY_FADE_MS = 160;

export interface HorizonLevelIndicatorProps {
  readonly state: HorizonLevelState;
  readonly visible?: boolean;
}

export const HorizonLevelIndicator = React.memo(function HorizonLevelIndicator({
  state,
  visible = true,
}: HorizonLevelIndicatorProps): React.JSX.Element {
  const rotationAnim = useRef(new Animated.Value(state.angleDeg)).current;
  const opacityAnim = useRef(new Animated.Value(visible && state.isVisible ? 1 : 0)).current;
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

  const active = visible && state.isVisible;

  useEffect(() => {
    if (reduceMotionRef.current) {
      opacityAnim.setValue(active ? 1 : 0);
      return;
    }
    Animated.timing(opacityAnim, {
      toValue: active ? 1 : 0,
      duration: VISIBILITY_FADE_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [active, opacityAnim]);

  useEffect(() => {
    if (!state.isVisible) {
      return;
    }
    if (reduceMotionRef.current) {
      rotationAnim.setValue(state.angleDeg);
      return;
    }
    Animated.timing(rotationAnim, {
      toValue: state.angleDeg,
      duration: ROTATION_ANIMATION_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [rotationAnim, state.angleDeg, state.isVisible]);

  const rotateInterpolated = rotationAnim.interpolate({
    inputRange: [-45, 45],
    outputRange: ['-45deg', '45deg'],
  });

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.container, { opacity: opacityAnim }]}
    >
      <View style={styles.reticleRow}>
        {/* Fixed outer reference wing notches */}
        <View style={[styles.wingTick, state.isLevel && styles.wingTickLevel]} />

        {/* Dynamic horizon bar rotating with device roll */}
        <Animated.View
          style={[
            styles.horizonBarWrap,
            { transform: [{ rotate: rotateInterpolated }] },
          ]}
        >
          <View style={[styles.endNotch, state.isLevel && styles.lineLevel]} />
          <View style={[styles.centerLine, state.isLevel && styles.lineLevel]} />
          <View style={[styles.endNotch, state.isLevel && styles.lineLevel]} />
        </Animated.View>

        <View style={[styles.wingTick, state.isLevel && styles.wingTickLevel]} />
      </View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reticleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  wingTick: {
    width: 14,
    height: 1.5,
    borderRadius: 1,
    backgroundColor: 'rgba(244, 246, 250, 0.36)',
  },
  wingTickLevel: {
    backgroundColor: colors.accent,
  },
  horizonBarWrap: {
    width: 96,
    height: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLine: {
    flex: 1,
    height: 1.5,
    borderRadius: 1,
    backgroundColor: 'rgba(244, 246, 250, 0.78)',
  },
  endNotch: {
    width: 1.5,
    height: 6,
    borderRadius: 1,
    backgroundColor: 'rgba(244, 246, 250, 0.78)',
  },
  lineLevel: {
    backgroundColor: colors.accent,
  },
});
