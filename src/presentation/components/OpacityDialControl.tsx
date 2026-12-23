import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  type AccessibilityActionEvent,
  Animated,
  Easing,
  type LayoutChangeEvent,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  DIAL_MAX_OPACITY,
  DIAL_MIN_OPACITY,
  DIAL_OPACITY_STEP,
  OverlayDisplayPolicy,
  OverlayOpacityDialPolicy,
} from '@domain/index';
import {
  colors,
  MIN_TOUCH_TARGET_DP,
  radii,
  spacing,
  typography,
} from '@presentation/theme/tokens';

const TRACK_HORIZONTAL_INSET = 10;
const NEEDLE_ANIMATION_MS = 140;
const TAP_MOVEMENT_THRESHOLD_PX = 4;

export interface OpacityDialControlProps {
  readonly value: number;
  readonly onChange: (nextOpacity: number) => void;
  readonly onHapticCue?: ((kind: 'light' | 'success') => void) | undefined;
}

export const OpacityDialControl = React.memo(function OpacityDialControl({
  value,
  onChange,
  onHapticCue,
}: OpacityDialControlProps): React.JSX.Element {
  const snappedValue = OverlayOpacityDialPolicy.snapOpacity(value);
  const percentLabel = `${Math.round(snappedValue * 100)}%`;
  const tickValues = useMemo(() => OverlayOpacityDialPolicy.getTickValues(), []);

  const [trackWidth, setTrackWidth] = useState(0);
  const innerWidth = Math.max(trackWidth - TRACK_HORIZONTAL_INSET * 2, 1);

  const [reduceMotionEnabled, setReduceMotionEnabled] = useState(false);
  const indicatorX = useRef(new Animated.Value(0)).current;

  const currentOpacityRef = useRef(snappedValue);
  currentOpacityRef.current = snappedValue;

  const hasPositionedInitiallyRef = useRef(false);
  const innerWidthRef = useRef(innerWidth);
  innerWidthRef.current = innerWidth;

  const isDraggingRef = useRef(false);
  const movedRef = useRef(false);
  const dragStartPageXRef = useRef(0);
  const tapLocalXRef = useRef(0);
  const dragStartOpacityRef = useRef(snappedValue);
  const lastEmittedOpacityRef = useRef(snappedValue);

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const hapticRef = useRef(onHapticCue);
  hapticRef.current = onHapticCue;

  const reduceMotionRef = useRef(reduceMotionEnabled);
  reduceMotionRef.current = reduceMotionEnabled;

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) {
        setReduceMotionEnabled(enabled);
      }
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      setReduceMotionEnabled(enabled);
    });
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);

  const moveNeedle = useCallback(
    (opacity: number, immediate: boolean) => {
      if (trackWidth <= 0) {
        return;
      }
      const ratio = OverlayOpacityDialPolicy.opacityToNormalizedRatio(opacity);
      const targetX = ratio * innerWidth;

      if (immediate || reduceMotionRef.current) {
        indicatorX.setValue(targetX);
        return;
      }

      Animated.timing(indicatorX, {
        toValue: targetX,
        duration: NEEDLE_ANIMATION_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    },
    [indicatorX, innerWidth, trackWidth],
  );

  useEffect(() => {
    if (trackWidth <= 0) {
      return;
    }
    if (!isDraggingRef.current) {
      lastEmittedOpacityRef.current = snappedValue;
      const shouldSnapInitial = !hasPositionedInitiallyRef.current;
      hasPositionedInitiallyRef.current = true;
      moveNeedle(snappedValue, shouldSnapInitial);
    }
  }, [moveNeedle, snappedValue, trackWidth]);

  const commitOpacity = useCallback(
    (nextOpacity: number, immediateNeedle: boolean) => {
      const normalized = OverlayOpacityDialPolicy.snapOpacity(nextOpacity);
      moveNeedle(normalized, immediateNeedle);

      if (OverlayOpacityDialPolicy.shouldTriggerOpacityHaptic(lastEmittedOpacityRef.current, normalized)) {
        lastEmittedOpacityRef.current = normalized;
        hapticRef.current?.('light');
        onChangeRef.current(normalized);
      }
    },
    [moveNeedle],
  );

  const commitOpacityRef = useRef(commitOpacity);
  commitOpacityRef.current = commitOpacity;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (evt) => {
          isDraggingRef.current = true;
          movedRef.current = false;
          dragStartPageXRef.current = evt.nativeEvent.pageX;
          tapLocalXRef.current = evt.nativeEvent.locationX;
          dragStartOpacityRef.current = currentOpacityRef.current;
          lastEmittedOpacityRef.current = currentOpacityRef.current;
        },
        onPanResponderMove: (evt) => {
          const dx = evt.nativeEvent.pageX - dragStartPageXRef.current;
          if (Math.abs(dx) > TAP_MOVEMENT_THRESHOLD_PX) {
            movedRef.current = true;
          }

          if (!movedRef.current) {
            return;
          }

          const next = OverlayOpacityDialPolicy.applyDragDelta(
            dragStartOpacityRef.current,
            dx,
            innerWidthRef.current,
          );
          commitOpacityRef.current(next, true);
        },
        onPanResponderRelease: () => {
          const wasDrag = movedRef.current;
          isDraggingRef.current = false;
          movedRef.current = false;

          if (!wasDrag) {
            const next = OverlayOpacityDialPolicy.positionToOpacity(
              tapLocalXRef.current - TRACK_HORIZONTAL_INSET,
              innerWidthRef.current,
            );
            commitOpacityRef.current(next, false);
          }
        },
        onPanResponderTerminate: () => {
          isDraggingRef.current = false;
          movedRef.current = false;
        },
      }),
    [],
  );

  const handleTrackLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const measured = event.nativeEvent.layout.width;
      if (measured > 0 && Math.abs(measured - trackWidth) > 0.5) {
        setTrackWidth(measured);
      }
    },
    [trackWidth],
  );

  const handleCyclePreset = useCallback(() => {
    const nextPreset = OverlayDisplayPolicy.nextOpacityPreset(currentOpacityRef.current);
    const normalized = OverlayOpacityDialPolicy.snapOpacity(nextPreset);
    lastEmittedOpacityRef.current = normalized;
    moveNeedle(normalized, false);
    hapticRef.current?.('light');
    onChangeRef.current(normalized);
  }, [moveNeedle]);

  const handleAccessibilityAction = useCallback(
    (event: AccessibilityActionEvent) => {
      const delta = event.nativeEvent.actionName === 'increment' ? DIAL_OPACITY_STEP : -DIAL_OPACITY_STEP;
      const next = OverlayOpacityDialPolicy.snapOpacity(currentOpacityRef.current + delta);
      commitOpacity(next, false);
    },
    [commitOpacity],
  );

  return (
    <View
      style={styles.pill}
      accessible={false}
    >
      <View
        style={styles.trackTouchArea}
        onLayout={handleTrackLayout}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Opacidad del overlay"
        accessibilityValue={{
          min: Math.round(DIAL_MIN_OPACITY * 100),
          max: Math.round(DIAL_MAX_OPACITY * 100),
          now: Math.round(snappedValue * 100),
          text: percentLabel,
        }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={handleAccessibilityAction}
        {...panResponder.panHandlers}
      >
        <View pointerEvents="none" style={styles.ticksRow}>
          {tickValues.map((tick) => {
            const isMajor = OverlayOpacityDialPolicy.isMajorMark(tick);
            const isNearNeedle = Math.abs(tick - snappedValue) < DIAL_OPACITY_STEP / 2;
            return (
              <View
                key={tick}
                style={[
                  styles.tick,
                  isMajor ? styles.tickMajor : styles.tickMinor,
                  isNearNeedle && styles.tickActive,
                ]}
              />
            );
          })}
        </View>

        {trackWidth > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.needleAnchor,
              {
                transform: [{ translateX: indicatorX }],
              },
            ]}
          >
            <View style={styles.needleLine} />
            <View style={styles.needleDot} />
          </Animated.View>
        ) : null}
      </View>

      <Pressable
        onPress={handleCyclePreset}
        accessibilityRole="button"
        accessibilityLabel={`Opacidad ${percentLabel}. Toca para cambiar preset`}
        style={({ pressed }) => [styles.valueChip, pressed && styles.pressed]}
      >
        <Text style={styles.valueText} numberOfLines={1}>
          {percentLabel}
        </Text>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  pill: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET_DP,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.floatingPillBg,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    borderRadius: radii.pill,
    paddingLeft: spacing.xs,
    paddingRight: 2,
    gap: 4,
  },
  trackTouchArea: {
    flex: 1,
    height: MIN_TOUCH_TARGET_DP,
    justifyContent: 'center',
    paddingHorizontal: TRACK_HORIZONTAL_INSET,
  },
  ticksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 20,
  },
  tick: {
    borderRadius: 1,
  },
  tickMinor: {
    width: 1.5,
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
  },
  tickMajor: {
    width: 2,
    height: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.62)',
  },
  tickActive: {
    backgroundColor: colors.accent,
  },
  needleAnchor: {
    position: 'absolute',
    left: TRACK_HORIZONTAL_INSET - 4,
    top: 8,
    width: 8,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  needleLine: {
    width: 2.5,
    height: 22,
    borderRadius: 2,
    backgroundColor: colors.accent,
  },
  needleDot: {
    position: 'absolute',
    top: 1,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.textPrimary,
  },
  valueChip: {
    minWidth: MIN_TOUCH_TARGET_DP,
    minHeight: MIN_TOUCH_TARGET_DP - 4,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueText: {
    ...typography.monoMetric,
    fontSize: 11,
    color: colors.accent,
  },
  pressed: {
    opacity: 0.78,
  },
});
