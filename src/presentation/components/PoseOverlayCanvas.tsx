import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  type LayoutChangeEvent,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  type CameraShotPlan,
  type CoachingFeedback,
  DEFAULT_CONTROLS_VISIBLE,
  DEFAULT_OVERLAY_TRANSFORM,
  type OverlayTransform,
  OverlayTransformPolicy,
  type PoseCategory,
  type PoseGuide,
  PoseNavigationPolicy,
  resetOverlayTransform,
  ShotPlanPolicy,
  type ViewportDimensions,
} from '@domain/index';
import { POSE_OVERLAY_ASSETS } from '@presentation/assets/poseOverlays';
import {
  CameraFramingIcon,
  ChevronIcon,
  ResetTransformIcon,
} from '@presentation/components/StudioIcons';
import {
  colors,
  MIN_TOUCH_TARGET_DP,
  radii,
  spacing,
  typography,
} from '@presentation/theme/tokens';

const CATEGORY_SHORT_LABELS: Record<PoseCategory, string> = {
  STANDING: 'De pie',
  THREE_QUARTER: '3/4',
  LEANING: 'Apoyado',
  SEATED: 'Sentado',
  WALKING: 'Caminando',
  MIRROR: 'Espejo',
  SELFIE: 'Selfie',
  PORTRAIT: 'Retrato',
};

const DOUBLE_TAP_WINDOW_MS = 260;
const TAP_MOVEMENT_THRESHOLD_PX = 6;
const RESET_ANIMATION_MS = 160;
const CHROME_FADE_MS = 180;

type GestureMode = 'NONE' | 'PAN' | 'PINCH';

interface GestureAnchor {
  readonly touchX: number;
  readonly touchY: number;
  readonly midX: number;
  readonly midY: number;
  readonly dist: number;
  readonly baseTransform: OverlayTransform;
}

export interface PoseOverlayCanvasProps {
  readonly guide: PoseGuide | null;
  readonly showOverlay?: boolean;
  readonly overlayOpacity?: number;
  readonly overlayMirrored?: boolean;
  readonly controlsVisible?: boolean;
  readonly onToggleCleanPreview?: (() => void) | undefined;
  readonly coachingFeedback?: CoachingFeedback | null;
  readonly isAnalyzing?: boolean;
  readonly coachError?: string | null;
  readonly liveCoachActive?: boolean;
  readonly onStepPose?: ((direction: 'PREV' | 'NEXT') => void) | undefined;
  readonly currentZoom?: number | undefined;
  readonly onApplyRecommendedZoom?: ((plan: CameraShotPlan) => void) | undefined;
  readonly onHapticCue?: ((kind: 'light' | 'success') => void) | undefined;
  readonly topRightReservation?: boolean;
}

export function PoseOverlayCanvas({
  guide,
  showOverlay = true,
  overlayOpacity = 0.45,
  overlayMirrored = false,
  controlsVisible = DEFAULT_CONTROLS_VISIBLE,
  onToggleCleanPreview,
  coachingFeedback = null,
  isAnalyzing = false,
  coachError = null,
  liveCoachActive = false,
  onStepPose,
  currentZoom = 1,
  onApplyRecommendedZoom,
  onHapticCue,
  topRightReservation = false,
}: PoseOverlayCanvasProps): React.JSX.Element {
  const [cueExpanded, setCueExpanded] = useState(false);
  const [isTransformed, setIsTransformed] = useState(false);
  const [reduceMotionEnabled, setReduceMotionEnabled] = useState(false);

  const canTransformRef = useRef(false);
  canTransformRef.current = Boolean(guide && showOverlay);

  const onToggleCleanPreviewRef = useRef(onToggleCleanPreview);
  onToggleCleanPreviewRef.current = onToggleCleanPreview;

  const hapticCueRef = useRef(onHapticCue);
  hapticCueRef.current = onHapticCue;

  const viewportRef = useRef<ViewportDimensions>({ width: 0, height: 0 });
  const transformRef = useRef<OverlayTransform>(DEFAULT_OVERLAY_TRANSFORM);
  const isTransformedRef = useRef(false);

  const animTranslateX = useRef(new Animated.Value(0)).current;
  const animTranslateY = useRef(new Animated.Value(0)).current;
  const animScale = useRef(new Animated.Value(1)).current;
  const chromeOpacity = useRef(new Animated.Value(controlsVisible ? 1 : 0)).current;
  const shotPlanOpacity = useRef(new Animated.Value(1)).current;

  const hintOpacity = useMemo(
    () =>
      chromeOpacity.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 0],
      }),
    [chromeOpacity],
  );

  const gestureModeRef = useRef<GestureMode>('NONE');
  const movedDuringTapRef = useRef(false);
  const lastTapEpochRef = useRef(0);
  const pendingSingleTapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gestureAnchorRef = useRef<GestureAnchor>({
    touchX: 0,
    touchY: 0,
    midX: 0,
    midY: 0,
    dist: 1,
    baseTransform: DEFAULT_OVERLAY_TRANSFORM,
  });

  const prevGuideIdRef = useRef<string | undefined>(guide?.id);

  const clearPendingSingleTap = useCallback(() => {
    if (pendingSingleTapTimerRef.current !== null) {
      clearTimeout(pendingSingleTapTimerRef.current);
      pendingSingleTapTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearPendingSingleTap(), [clearPendingSingleTap]);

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

  useEffect(() => {
    if (reduceMotionEnabled) {
      chromeOpacity.setValue(controlsVisible ? 1 : 0);
      return;
    }
    Animated.timing(chromeOpacity, {
      toValue: controlsVisible ? 1 : 0,
      duration: CHROME_FADE_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [chromeOpacity, controlsVisible, reduceMotionEnabled]);

  const syncAnimatedValuesImmediate = useCallback(
    (next: OverlayTransform) => {
      transformRef.current = next;
      animTranslateX.setValue(next.translateX);
      animTranslateY.setValue(next.translateY);
      animScale.setValue(next.scale);

      const transformedNow = OverlayTransformPolicy.isTransformed(next);
      if (transformedNow !== isTransformedRef.current) {
        isTransformedRef.current = transformedNow;
        setIsTransformed(transformedNow);
      }
    },
    [animScale, animTranslateX, animTranslateY],
  );

  useEffect(() => {
    if (prevGuideIdRef.current !== guide?.id) {
      prevGuideIdRef.current = guide?.id;
      clearPendingSingleTap();
      lastTapEpochRef.current = 0;
      syncAnimatedValuesImmediate(resetOverlayTransform());
    }
  }, [clearPendingSingleTap, guide?.id, syncAnimatedValuesImmediate]);

  const handleResetTransform = useCallback(() => {
    clearPendingSingleTap();
    lastTapEpochRef.current = 0;
    const clean = resetOverlayTransform();
    transformRef.current = clean;
    isTransformedRef.current = false;
    setIsTransformed(false);
    hapticCueRef.current?.('light');

    if (reduceMotionEnabled) {
      animTranslateX.setValue(0);
      animTranslateY.setValue(0);
      animScale.setValue(1);
      return;
    }

    Animated.parallel([
      Animated.timing(animTranslateX, {
        toValue: 0,
        duration: RESET_ANIMATION_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(animTranslateY, {
        toValue: 0,
        duration: RESET_ANIMATION_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(animScale, {
        toValue: 1,
        duration: RESET_ANIMATION_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [animScale, animTranslateX, animTranslateY, clearPendingSingleTap, reduceMotionEnabled]);

  const handleResetRef = useRef(handleResetTransform);
  handleResetRef.current = handleResetTransform;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () =>
          Boolean(canTransformRef.current || onToggleCleanPreviewRef.current),
        onMoveShouldSetPanResponder: () => canTransformRef.current,
        onPanResponderTerminationRequest: () => true,
        onPanResponderGrant: (evt) => {
          movedDuringTapRef.current = false;
          const touches = evt.nativeEvent.touches;

          if (touches.length >= 2) {
            const t0 = touches[0]!;
            const t1 = touches[1]!;
            gestureModeRef.current = 'PINCH';
            movedDuringTapRef.current = true;
            clearPendingSingleTap();
            gestureAnchorRef.current = {
              touchX: 0,
              touchY: 0,
              midX: (t0.pageX + t1.pageX) / 2,
              midY: (t0.pageY + t1.pageY) / 2,
              dist: Math.max(Math.hypot(t1.pageX - t0.pageX, t1.pageY - t0.pageY), 10),
              baseTransform: transformRef.current,
            };
            return;
          }

          if (touches.length === 1) {
            const t0 = touches[0]!;
            gestureModeRef.current = 'PAN';
            gestureAnchorRef.current = {
              touchX: t0.pageX,
              touchY: t0.pageY,
              midX: t0.pageX,
              midY: t0.pageY,
              dist: 1,
              baseTransform: transformRef.current,
            };
          }
        },
        onPanResponderMove: (evt) => {
          const touches = evt.nativeEvent.touches;
          if (touches.length >= 2) {
            if (!canTransformRef.current) {
              return;
            }
            const t0 = touches[0]!;
            const t1 = touches[1]!;
            const dist = Math.max(Math.hypot(t1.pageX - t0.pageX, t1.pageY - t0.pageY), 10);
            const midX = (t0.pageX + t1.pageX) / 2;
            const midY = (t0.pageY + t1.pageY) / 2;
            movedDuringTapRef.current = true;
            clearPendingSingleTap();

            if (gestureModeRef.current !== 'PINCH') {
              gestureModeRef.current = 'PINCH';
              gestureAnchorRef.current = {
                touchX: 0,
                touchY: 0,
                midX,
                midY,
                dist,
                baseTransform: transformRef.current,
              };
              return;
            }

            const anchor = gestureAnchorRef.current;
            const ratio = dist / anchor.dist;
            const scaled = OverlayTransformPolicy.applyPinchScale(
              anchor.baseTransform,
              ratio,
              viewportRef.current,
            );
            const next = OverlayTransformPolicy.applyPanDelta(
              scaled,
              midX - anchor.midX,
              midY - anchor.midY,
              viewportRef.current,
            );
            syncAnimatedValuesImmediate(next);
            return;
          }

          if (touches.length === 1) {
            const t0 = touches[0]!;
            if (gestureModeRef.current !== 'PAN') {
              gestureModeRef.current = 'PAN';
              gestureAnchorRef.current = {
                touchX: t0.pageX,
                touchY: t0.pageY,
                midX: t0.pageX,
                midY: t0.pageY,
                dist: 1,
                baseTransform: transformRef.current,
              };
              return;
            }

            const anchor = gestureAnchorRef.current;
            const dx = t0.pageX - anchor.touchX;
            const dy = t0.pageY - anchor.touchY;
            if (Math.hypot(dx, dy) > TAP_MOVEMENT_THRESHOLD_PX) {
              movedDuringTapRef.current = true;
              clearPendingSingleTap();
            }

            if (!canTransformRef.current) {
              return;
            }

            const next = OverlayTransformPolicy.applyPanDelta(
              anchor.baseTransform,
              dx,
              dy,
              viewportRef.current,
            );
            syncAnimatedValuesImmediate(next);
          }
        },
        onPanResponderRelease: () => {
          gestureModeRef.current = 'NONE';
          if (movedDuringTapRef.current) {
            return;
          }

          const toggleCleanPreview = onToggleCleanPreviewRef.current;
          const canDoubleTapReset =
            canTransformRef.current && OverlayTransformPolicy.isTransformed(transformRef.current);

          if (!canDoubleTapReset) {
            lastTapEpochRef.current = 0;
            clearPendingSingleTap();
            toggleCleanPreview?.();
            return;
          }

          const now = Date.now();
          if (now - lastTapEpochRef.current <= DOUBLE_TAP_WINDOW_MS) {
            lastTapEpochRef.current = 0;
            clearPendingSingleTap();
            handleResetRef.current();
            return;
          }

          lastTapEpochRef.current = now;
          if (toggleCleanPreview) {
            clearPendingSingleTap();
            pendingSingleTapTimerRef.current = setTimeout(() => {
              pendingSingleTapTimerRef.current = null;
              lastTapEpochRef.current = 0;
              onToggleCleanPreviewRef.current?.();
            }, DOUBLE_TAP_WINDOW_MS);
          }
        },
        onPanResponderTerminate: () => {
          gestureModeRef.current = 'NONE';
        },
      }),
    [clearPendingSingleTap, syncAnimatedValuesImmediate],
  );

  const handleViewportLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width, height } = event.nativeEvent.layout;
      viewportRef.current = { width, height };
      if (OverlayTransformPolicy.isTransformed(transformRef.current)) {
        const clamped = OverlayTransformPolicy.clampTransform(transformRef.current, {
          width,
          height,
        });
        syncAnimatedValuesImmediate(clamped);
      }
    },
    [syncAnimatedValuesImmediate],
  );

  const showCoachHud = Boolean(coachError || coachingFeedback || liveCoachActive || isAnalyzing);
  const positionMeta = PoseNavigationPolicy.getCategoryPosition(guide);
  const shotPlan = useMemo(() => ShotPlanPolicy.resolveShotPlanForPose(guide), [guide]);
  const isZoomAligned = shotPlan
    ? ShotPlanPolicy.isZoomMatchingRecommendation(currentZoom, shotPlan.recommendedZoom)
    : false;

  useEffect(() => {
    if (!shotPlan || reduceMotionEnabled) {
      shotPlanOpacity.setValue(1);
      return;
    }
    shotPlanOpacity.setValue(0.35);
    Animated.timing(shotPlanOpacity, {
      toValue: 1,
      duration: 160,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [guide?.id, reduceMotionEnabled, shotPlan, shotPlanOpacity]);

  return (
    <View
      pointerEvents="box-none"
      style={StyleSheet.absoluteFillObject}
      onLayout={handleViewportLayout}
    >
      {/* Interactive gesture/tap canvas sitting cleanly below floating chrome */}
      <View
        pointerEvents={(guide && showOverlay) || onToggleCleanPreview ? 'auto' : 'none'}
        style={StyleSheet.absoluteFillObject}
        {...panResponder.panHandlers}
      >
        {guide && showOverlay ? (
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFillObject,
              {
                transform: [
                  { translateX: animTranslateX },
                  { translateY: animTranslateY },
                  { scale: animScale },
                ],
              },
            ]}
          >
            <Image
              source={POSE_OVERLAY_ASSETS[guide.overlayKey]}
              style={[
                styles.overlayImage,
                {
                  opacity: overlayOpacity,
                  transform: [{ scaleX: overlayMirrored ? -1 : 1 }],
                },
              ]}
              resizeMode="contain"
              accessibilityElementsHidden
            />
          </Animated.View>
        ) : null}
      </View>

      {/* Fading floating HUD chrome (hidden smoothly during Clean Preview mode) */}
      <Animated.View
        pointerEvents={controlsVisible ? 'box-none' : 'none'}
        style={[StyleSheet.absoluteFillObject, { opacity: chromeOpacity }]}
      >
        <View pointerEvents="none" style={[styles.cornerBracket, styles.topLeft]} />
        <View pointerEvents="none" style={[styles.cornerBracket, styles.topRight]} />
        <View pointerEvents="none" style={[styles.cornerBracket, styles.bottomLeft]} />
        <View pointerEvents="none" style={[styles.cornerBracket, styles.bottomRight]} />

        <View
          pointerEvents="box-none"
          style={[styles.topHudStack, topRightReservation && styles.topHudStackWithRightGap]}
        >
          {showCoachHud ? (
            <View
              pointerEvents="none"
              style={[
                styles.topPill,
                styles.coachPill,
                coachError
                  ? styles.hudPillError
                  : coachingFeedback?.urgency === 'CAPTURE_NOW'
                    ? styles.hudPillSuccess
                    : null,
              ]}
            >
              <View style={styles.hudHeaderRow}>
                <Text style={styles.hudAccentLabel}>Coach IA</Text>
                {isAnalyzing ? <ActivityIndicator size="small" color={colors.accent} /> : null}
              </View>
              {coachError ? (
                <Text style={styles.hudErrorText}>{coachError}</Text>
              ) : coachingFeedback ? (
                <Text style={styles.hudInstruction}>{coachingFeedback.instruction}</Text>
              ) : (
                <Text style={styles.hudSubtleText}>Analizando encuadre…</Text>
              )}
            </View>
          ) : guide && showOverlay ? (
            <Pressable
              onPress={() => setCueExpanded((prev) => !prev)}
              accessibilityRole="button"
              accessibilityState={{ expanded: cueExpanded }}
              accessibilityLabel={`Indicaciones de pose ${guide.title}. Toca para ${cueExpanded ? 'contraer' : 'ver detalles'}`}
              style={({ pressed }) => [styles.topPill, pressed && styles.pressed]}
            >
              <View style={styles.hudHeaderRow}>
                <View style={styles.cueSummaryLeft}>
                  <Text style={styles.hudAccentLabel}>
                    {CATEGORY_SHORT_LABELS[guide.category]}
                    {positionMeta ? ` ${positionMeta.position}/${positionMeta.total}` : ''}
                  </Text>
                  <Text style={styles.cueTitle} numberOfLines={1}>
                    {guide.title}
                  </Text>
                  {overlayMirrored ? <Text style={styles.mirrorTag}>Espejada</Text> : null}
                </View>
                <ChevronIcon
                  direction={cueExpanded ? 'up' : 'down'}
                  size={16}
                  color={colors.textSecondary}
                />
              </View>

              {cueExpanded ? (
                <View style={styles.expandedCueBody}>
                  <Text style={styles.cueLine}>
                    <Text style={styles.cueKey}>Pose: </Text>
                    {guide.subjectCue}
                  </Text>
                  <Text style={styles.cueLine}>
                    <Text style={styles.cueKey}>Cámara: </Text>
                    {guide.photographerCue}
                  </Text>
                  {shotPlan ? (
                    <Text style={styles.cueLine}>
                      <Text style={styles.cueKey}>Encuadre: </Text>
                      {ShotPlanPolicy.formatShotPlanBadge(shotPlan)}
                      {shotPlan.angleHint ? ` · ${shotPlan.angleHint}` : ''}
                    </Text>
                  ) : null}
                </View>
              ) : null}
            </Pressable>
          ) : null}

          {guide && showOverlay && shotPlan ? (
            <Animated.View
              pointerEvents="box-none"
              style={{ opacity: shotPlanOpacity, alignSelf: 'flex-start' }}
            >
              <Pressable
                onPress={() => onApplyRecommendedZoom?.(shotPlan)}
                accessibilityRole="button"
                accessibilityState={{ selected: isZoomAligned }}
                accessibilityLabel={
                  isZoomAligned
                    ? `Encuadre recomendado ${ShotPlanPolicy.formatShotPlanBadge(shotPlan)}, zoom alineado`
                    : `Encuadre recomendado ${ShotPlanPolicy.formatShotPlanBadge(shotPlan)}. Toca para aplicar zoom ${shotPlan.recommendedZoom}×`
                }
                style={({ pressed }) => [
                  styles.shotPlanPill,
                  isZoomAligned && styles.shotPlanPillAligned,
                  pressed && styles.pressed,
                ]}
              >
                <CameraFramingIcon
                  size={15}
                  color={isZoomAligned ? colors.accent : colors.textPrimary}
                />
                <Text style={styles.shotPlanText} numberOfLines={1}>
                  {ShotPlanPolicy.formatShotPlanBadge(shotPlan)}
                </Text>
                <View
                  style={[
                    styles.shotPlanDot,
                    isZoomAligned ? styles.shotPlanDotAligned : styles.shotPlanDotPending,
                  ]}
                />
              </Pressable>
            </Animated.View>
          ) : null}
        </View>

        {guide && showOverlay && isTransformed ? (
          <Pressable
            onPress={handleResetTransform}
            accessibilityRole="button"
            accessibilityLabel="Reiniciar posición y tamaño de la pose"
            style={({ pressed }) => [styles.resetPill, pressed && styles.pressed]}
          >
            <ResetTransformIcon size={14} color={colors.accent} />
            <Text style={styles.resetPillText}>Reset</Text>
          </Pressable>
        ) : null}

        {guide && onStepPose ? (
          <>
            <Pressable
              onPress={() => onStepPose('PREV')}
              accessibilityRole="button"
              accessibilityLabel="Pose anterior en la categoría actual"
              style={({ pressed }) => [
                styles.stepArrowBtn,
                styles.stepArrowLeft,
                pressed && styles.pressed,
              ]}
            >
              <ChevronIcon direction="left" size={20} color={colors.textPrimary} />
            </Pressable>

            <Pressable
              onPress={() => onStepPose('NEXT')}
              accessibilityRole="button"
              accessibilityLabel="Siguiente pose en la categoría actual"
              style={({ pressed }) => [
                styles.stepArrowBtn,
                styles.stepArrowRight,
                pressed && styles.pressed,
              ]}
            >
              <ChevronIcon direction="right" size={20} color={colors.textPrimary} />
            </Pressable>
          </>
        ) : null}
      </Animated.View>

      {onToggleCleanPreview ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.cleanHintContainer, { opacity: hintOpacity }]}
        >
          <View style={styles.cleanHintPill}>
            <Text style={styles.cleanHintText}>Toca para mostrar controles</Text>
          </View>
        </Animated.View>
      ) : null}
    </View>
  );
}

const BRACKET_SIZE = 16;
const BRACKET_INSET = 12;

const styles = StyleSheet.create({
  cornerBracket: {
    position: 'absolute',
    width: BRACKET_SIZE,
    height: BRACKET_SIZE,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  topLeft: {
    top: BRACKET_INSET,
    left: BRACKET_INSET,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
  },
  topRight: {
    top: BRACKET_INSET,
    right: BRACKET_INSET,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
  },
  bottomLeft: {
    bottom: BRACKET_INSET,
    left: BRACKET_INSET,
    borderBottomWidth: 1.5,
    borderLeftWidth: 1.5,
  },
  bottomRight: {
    bottom: BRACKET_INSET,
    right: BRACKET_INSET,
    borderBottomWidth: 1.5,
    borderRightWidth: 1.5,
  },
  overlayImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  topHudStack: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    right: spacing.sm,
    gap: 6,
  },
  topHudStackWithRightGap: {
    right: 64,
  },
  topPill: {
    minHeight: MIN_TOUCH_TARGET_DP,
    backgroundColor: colors.floatingPillBg,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    justifyContent: 'center',
  },
  shotPlanPill: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.floatingPillBg,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  shotPlanPillAligned: {
    borderColor: colors.floatingPillActiveBorder,
    backgroundColor: colors.floatingPillActiveBg,
  },
  shotPlanText: {
    ...typography.monoMetric,
    fontSize: 12,
    color: colors.textPrimary,
  },
  shotPlanDot: {
    width: 7,
    height: 7,
    borderRadius: radii.pill,
  },
  shotPlanDotAligned: {
    backgroundColor: colors.accent,
  },
  shotPlanDotPending: {
    borderWidth: 1.5,
    borderColor: colors.textSecondary,
  },
  coachPill: {
    backgroundColor: colors.floatingPillStrongBg,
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
    gap: spacing.xs,
  },
  cueSummaryLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  hudAccentLabel: {
    ...typography.monoMetric,
    fontSize: 11,
    color: colors.accent,
  },
  cueTitle: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
    flexShrink: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.45)',
    textShadowRadius: 2,
  },
  mirrorTag: {
    ...typography.caption,
    fontSize: 10,
    color: '#D5DBE6',
  },
  expandedCueBody: {
    marginTop: spacing.xs,
    paddingTop: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.floatingPillBorder,
    gap: 4,
  },
  cueLine: {
    ...typography.caption,
    color: '#D5DBE6',
    lineHeight: 17,
  },
  cueKey: {
    color: colors.textPrimary,
    fontWeight: '600',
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
  resetPill: {
    position: 'absolute',
    bottom: 72,
    alignSelf: 'center',
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.floatingPillBg,
    borderWidth: 1,
    borderColor: colors.floatingPillActiveBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  resetPillText: {
    ...typography.caption,
    color: colors.accent,
    fontWeight: '600',
  },
  stepArrowBtn: {
    position: 'absolute',
    bottom: 72,
    width: MIN_TOUCH_TARGET_DP,
    height: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.pill,
    backgroundColor: colors.floatingPillBg,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepArrowLeft: {
    left: spacing.sm,
  },
  stepArrowRight: {
    right: spacing.sm,
  },
  cleanHintContainer: {
    position: 'absolute',
    bottom: spacing.md,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  cleanHintPill: {
    backgroundColor: colors.floatingPillBg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.floatingPillBorder,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  cleanHintText: {
    ...typography.caption,
    fontSize: 11,
    color: '#D5DBE6',
  },
  pressed: {
    opacity: 0.78,
  },
});
