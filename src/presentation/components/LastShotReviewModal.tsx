import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  type LayoutChangeEvent,
  Modal,
  type NativeTouchEvent,
  PanResponder,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  DEFAULT_PREVIEW_ZOOM_TRANSFORM,
  DEFAULT_SHOW_POSE_COMPARISON,
  type LastCapturedShot,
  LastShotReviewPolicy,
  LastShotZoomPolicy,
  type PreviewZoomTransform,
  resetPreviewZoom,
  type ViewportDimensions,
} from '@domain/index';
import { POSE_OVERLAY_ASSETS } from '@presentation/assets/poseOverlays';
import { EyeIcon, ResetTransformIcon, TrashIcon } from '@presentation/components/StudioIcons';
import {
  colors,
  MIN_TOUCH_TARGET_DP,
  radii,
  spacing,
  typography,
} from '@presentation/theme/tokens';

const DOUBLE_TAP_WINDOW_MS = 260;
const TAP_MOVEMENT_THRESHOLD_PX = 6;
const ZOOM_ANIMATION_MS = 180;
const MIN_PINCH_TOUCH_DISTANCE_PX = 10;

type GestureMode = 'NONE' | 'PAN' | 'PINCH';

interface GestureAnchor {
  readonly touchX: number;
  readonly touchY: number;
  readonly midX: number;
  readonly midY: number;
  readonly dist: number;
  readonly baseTransform: PreviewZoomTransform;
}

interface PinchMeasurement {
  readonly midX: number;
  readonly midY: number;
  readonly dist: number;
}

export interface LastShotReviewModalProps {
  readonly visible: boolean;
  readonly shot: LastCapturedShot | null;
  readonly isDeleting?: boolean;
  readonly onHapticCue?: ((kind: 'light' | 'success') => void) | undefined;
  readonly onDiscardShot: (uri: string) => Promise<void>;
  readonly onClose: () => void;
}

function measurePinchTouches(first: NativeTouchEvent, second: NativeTouchEvent): PinchMeasurement {
  return {
    midX: (first.pageX + second.pageX) / 2,
    midY: (first.pageY + second.pageY) / 2,
    dist: Math.max(
      Math.hypot(second.pageX - first.pageX, second.pageY - first.pageY),
      MIN_PINCH_TOUCH_DISTANCE_PX,
    ),
  };
}

function createPanAnchor(
  touch: NativeTouchEvent,
  baseTransform: PreviewZoomTransform,
): GestureAnchor {
  return {
    touchX: touch.pageX,
    touchY: touch.pageY,
    midX: touch.pageX,
    midY: touch.pageY,
    dist: 1,
    baseTransform,
  };
}

function createPinchAnchor(
  first: NativeTouchEvent,
  second: NativeTouchEvent,
  baseTransform: PreviewZoomTransform,
): GestureAnchor {
  const measurement = measurePinchTouches(first, second);
  return {
    touchX: 0,
    touchY: 0,
    midX: measurement.midX,
    midY: measurement.midY,
    dist: measurement.dist,
    baseTransform,
  };
}

function formatCaptureTime(epochMs: number): string {
  const date = new Date(epochMs);
  if (Number.isNaN(date.getTime())) {
    return 'Recién capturada';
  }
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `Hoy · ${hh}:${mm}`;
}

export function LastShotReviewModal({
  visible,
  shot,
  isDeleting = false,
  onHapticCue,
  onDiscardShot,
  onClose,
}: LastShotReviewModalProps): React.JSX.Element {
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);
  const [imageLoadFailed, setImageLoadFailed] = useState(false);
  const [reduceMotionEnabled, setReduceMotionEnabled] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [displayScale, setDisplayScale] = useState(1);
  const [showPoseComparison, setShowPoseComparison] = useState<boolean>(
    DEFAULT_SHOW_POSE_COMPARISON,
  );

  const canGestureRef = useRef(false);
  canGestureRef.current = Boolean(visible && shot && !imageLoadFailed && !isDeleting);

  const isZoomedRef = useRef(false);
  const viewportRef = useRef<ViewportDimensions>({ width: 0, height: 0 });
  const transformRef = useRef<PreviewZoomTransform>(DEFAULT_PREVIEW_ZOOM_TRANSFORM);
  const hapticCueRef = useRef(onHapticCue);
  hapticCueRef.current = onHapticCue;

  const animTranslateX = useRef(new Animated.Value(0)).current;
  const animTranslateY = useRef(new Animated.Value(0)).current;
  const animScale = useRef(new Animated.Value(1)).current;

  const gestureModeRef = useRef<GestureMode>('NONE');
  const movedDuringTapRef = useRef(false);
  const lastTapEpochRef = useRef(0);
  const gestureAnchorRef = useRef<GestureAnchor>({
    touchX: 0,
    touchY: 0,
    midX: 0,
    midY: 0,
    dist: 1,
    baseTransform: DEFAULT_PREVIEW_ZOOM_TRANSFORM,
  });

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

  const syncZoomIndicator = useCallback((next: PreviewZoomTransform) => {
    const zoomedNow = LastShotZoomPolicy.isZoomed(next);
    if (zoomedNow !== isZoomedRef.current) {
      isZoomedRef.current = zoomedNow;
      setIsZoomed(zoomedNow);
    }
    const roundedDisplay = Math.round(next.scale * 10) / 10;
    setDisplayScale((prev) => (prev === roundedDisplay ? prev : roundedDisplay));
  }, []);

  const syncTransformImmediate = useCallback(
    (next: PreviewZoomTransform) => {
      animTranslateX.stopAnimation();
      animTranslateY.stopAnimation();
      animScale.stopAnimation();
      transformRef.current = next;
      animTranslateX.setValue(next.translateX);
      animTranslateY.setValue(next.translateY);
      animScale.setValue(next.scale);
      syncZoomIndicator(next);
    },
    [animScale, animTranslateX, animTranslateY, syncZoomIndicator],
  );

  const animateToTransform = useCallback(
    (next: PreviewZoomTransform) => {
      transformRef.current = next;
      syncZoomIndicator(next);

      if (reduceMotionEnabled) {
        animTranslateX.setValue(next.translateX);
        animTranslateY.setValue(next.translateY);
        animScale.setValue(next.scale);
        return;
      }

      Animated.parallel([
        Animated.timing(animTranslateX, {
          toValue: next.translateX,
          duration: ZOOM_ANIMATION_MS,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(animTranslateY, {
          toValue: next.translateY,
          duration: ZOOM_ANIMATION_MS,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(animScale, {
          toValue: next.scale,
          duration: ZOOM_ANIMATION_MS,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    },
    [animScale, animTranslateX, animTranslateY, reduceMotionEnabled, syncZoomIndicator],
  );

  const animateToTransformRef = useRef(animateToTransform);
  animateToTransformRef.current = animateToTransform;

  useEffect(() => {
    setConfirmingDiscard(false);
    setImageLoadFailed(false);
    setShowPoseComparison(LastShotReviewPolicy.resetPoseComparison());
    gestureModeRef.current = 'NONE';
    movedDuringTapRef.current = false;
    lastTapEpochRef.current = 0;
    syncTransformImmediate(resetPreviewZoom());
  }, [shot?.uri, syncTransformImmediate, visible]);

  const handleTogglePoseComparison = useCallback(() => {
    setShowPoseComparison((prev) => LastShotReviewPolicy.togglePoseComparison(prev, shot));
    hapticCueRef.current?.('light');
  }, [shot]);

  const handleFrameLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    viewportRef.current = { width, height };
  }, []);

  const handleResetZoom = useCallback(() => {
    lastTapEpochRef.current = 0;
    hapticCueRef.current?.('light');
    animateToTransform(resetPreviewZoom());
  }, [animateToTransform]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => canGestureRef.current,
        onMoveShouldSetPanResponder: (_evt, gestureState) =>
          canGestureRef.current &&
          (gestureState.numberActiveTouches >= 2 ||
            (isZoomedRef.current &&
              Math.hypot(gestureState.dx, gestureState.dy) > TAP_MOVEMENT_THRESHOLD_PX)),
        onPanResponderTerminationRequest: () => true,
        onPanResponderGrant: (evt) => {
          movedDuringTapRef.current = false;
          const touches = evt.nativeEvent.touches;

          if (touches.length >= 2) {
            gestureModeRef.current = 'PINCH';
            movedDuringTapRef.current = true;
            gestureAnchorRef.current = createPinchAnchor(
              touches[0]!,
              touches[1]!,
              transformRef.current,
            );
            return;
          }

          if (touches.length === 1) {
            gestureModeRef.current = 'PAN';
            gestureAnchorRef.current = createPanAnchor(touches[0]!, transformRef.current);
          }
        },
        onPanResponderMove: (evt) => {
          if (!canGestureRef.current) {
            return;
          }

          const touches = evt.nativeEvent.touches;
          if (touches.length >= 2) {
            const t0 = touches[0]!;
            const t1 = touches[1]!;
            movedDuringTapRef.current = true;

            if (gestureModeRef.current !== 'PINCH') {
              gestureModeRef.current = 'PINCH';
              gestureAnchorRef.current = createPinchAnchor(t0, t1, transformRef.current);
              return;
            }

            const measurement = measurePinchTouches(t0, t1);
            const anchor = gestureAnchorRef.current;
            const scaled = LastShotZoomPolicy.applyPinchScale(
              anchor.baseTransform,
              measurement.dist / anchor.dist,
              viewportRef.current,
            );
            const next = LastShotZoomPolicy.applyPanDelta(
              scaled,
              measurement.midX - anchor.midX,
              measurement.midY - anchor.midY,
              viewportRef.current,
            );
            syncTransformImmediate(next);
            return;
          }

          if (touches.length === 1) {
            const t0 = touches[0]!;
            if (gestureModeRef.current !== 'PAN') {
              gestureModeRef.current = 'PAN';
              gestureAnchorRef.current = createPanAnchor(t0, transformRef.current);
              return;
            }

            const anchor = gestureAnchorRef.current;
            const dx = t0.pageX - anchor.touchX;
            const dy = t0.pageY - anchor.touchY;
            if (Math.hypot(dx, dy) > TAP_MOVEMENT_THRESHOLD_PX) {
              movedDuringTapRef.current = true;
            }

            if (!LastShotZoomPolicy.isZoomed(anchor.baseTransform)) {
              return;
            }

            const next = LastShotZoomPolicy.applyPanDelta(
              anchor.baseTransform,
              dx,
              dy,
              viewportRef.current,
            );
            syncTransformImmediate(next);
          }
        },
        onPanResponderRelease: () => {
          const wasPinchOrDrag = movedDuringTapRef.current;
          gestureModeRef.current = 'NONE';
          movedDuringTapRef.current = false;

          if (wasPinchOrDrag) {
            if (!LastShotZoomPolicy.isZoomed(transformRef.current) && transformRef.current.scale > 1) {
              animateToTransformRef.current(resetPreviewZoom());
            }
            return;
          }

          if (!canGestureRef.current) {
            return;
          }

          const now = Date.now();
          if (now - lastTapEpochRef.current <= DOUBLE_TAP_WINDOW_MS) {
            lastTapEpochRef.current = 0;
            hapticCueRef.current?.('light');
            const next = LastShotZoomPolicy.toggleDoubleTap(
              transformRef.current,
              viewportRef.current,
            );
            animateToTransformRef.current(next);
            return;
          }

          lastTapEpochRef.current = now;
        },
        onPanResponderTerminate: () => {
          gestureModeRef.current = 'NONE';
          movedDuringTapRef.current = false;
        },
      }),
    [syncTransformImmediate],
  );

  const handleClose = (): void => {
    if (isDeleting) {
      return;
    }
    setConfirmingDiscard(false);
    setShowPoseComparison(LastShotReviewPolicy.resetPoseComparison());
    lastTapEpochRef.current = 0;
    syncTransformImmediate(resetPreviewZoom());
    onClose();
  };

  const canComparePose = LastShotReviewPolicy.canCompareWithPose(shot) && !imageLoadFailed;
  const comparisonOverlay = LastShotReviewPolicy.resolveComparisonOverlay(
    shot,
    showPoseComparison,
    !imageLoadFailed,
  );

  return (
    <Modal
      visible={visible && shot !== null}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <View style={styles.metaGroup}>
            <Text style={styles.title} numberOfLines={1}>
              {shot?.poseTitle ?? 'Cámara limpia'}
            </Text>
            {shot ? <Text style={styles.subtitle}>{formatCaptureTime(shot.capturedAtEpochMs)}</Text> : null}
          </View>

          <View style={styles.headerActions}>
            {canComparePose ? (
              <Pressable
                onPress={handleTogglePoseComparison}
                disabled={isDeleting}
                accessibilityRole="switch"
                accessibilityState={{ checked: comparisonOverlay.visible }}
                accessibilityLabel="Comparar foto con la pose"
                style={({ pressed }) => [
                  styles.poseComparePill,
                  comparisonOverlay.visible && styles.poseComparePillActive,
                  pressed && styles.pressed,
                ]}
              >
                <EyeIcon
                  visible={comparisonOverlay.visible}
                  size={15}
                  color={comparisonOverlay.visible ? colors.accent : colors.textPrimary}
                />
                <Text
                  style={[
                    styles.poseCompareText,
                    comparisonOverlay.visible && styles.poseCompareTextActive,
                  ]}
                >
                  Pose
                </Text>
              </Pressable>
            ) : null}

            <Pressable
              onPress={handleClose}
              disabled={isDeleting}
              accessibilityRole="button"
              accessibilityLabel="Cerrar vista previa"
              style={({ pressed }) => [styles.closePill, pressed && styles.pressed]}
            >
              <Text style={styles.closeText}>Cerrar</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.previewFrame} onLayout={handleFrameLayout}>
          <View
            pointerEvents={shot && !imageLoadFailed && !isDeleting ? 'auto' : 'none'}
            style={StyleSheet.absoluteFillObject}
            {...panResponder.panHandlers}
          >
            {shot && !imageLoadFailed ? (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.previewCanvas,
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
                  source={{ uri: shot.uri }}
                  style={styles.previewImage}
                  resizeMode="contain"
                  onError={() => setImageLoadFailed(true)}
                />
                {comparisonOverlay.visible && comparisonOverlay.overlayKey ? (
                  <Image
                    source={POSE_OVERLAY_ASSETS[comparisonOverlay.overlayKey]}
                    style={[
                      styles.comparisonOverlayImage,
                      {
                        opacity: comparisonOverlay.opacity,
                        transform: [{ scaleX: comparisonOverlay.mirrored ? -1 : 1 }],
                      },
                    ]}
                    resizeMode="contain"
                    accessibilityElementsHidden
                  />
                ) : null}
              </Animated.View>
            ) : (
              <View style={styles.emptyPreview}>
                <Text style={styles.emptyTitle}>Vista previa no disponible</Text>
                <Text style={styles.emptySubtitle}>
                  La captura ya no está disponible en la caché temporal del dispositivo.
                </Text>
              </View>
            )}
          </View>

          {shot && !imageLoadFailed && isZoomed ? (
            <Pressable
              onPress={handleResetZoom}
              disabled={isDeleting}
              accessibilityRole="button"
              accessibilityLabel={`Restablecer zoom (${displayScale}x)`}
              style={({ pressed }) => [styles.zoomBadgePill, pressed && styles.pressed]}
            >
              <ResetTransformIcon size={14} color={colors.accent} />
              <Text style={styles.zoomBadgeValue}>{displayScale.toFixed(1)}×</Text>
              <Text style={styles.zoomBadgeAction}>Restablecer</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.footer}>
          {confirmingDiscard && shot ? (
            <View style={styles.confirmRow}>
              <Text style={styles.confirmPrompt}>¿Descartar esta foto de la sesión?</Text>
              <View style={styles.confirmActions}>
                <Pressable
                  onPress={() => setConfirmingDiscard(false)}
                  disabled={isDeleting}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.neutralBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.neutralBtnText}>Cancelar</Text>
                </Pressable>
                <Pressable
                  onPress={() => void onDiscardShot(shot.uri)}
                  disabled={isDeleting}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.dangerBtn,
                    isDeleting && styles.disabledBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  {isDeleting ? (
                    <ActivityIndicator size="small" color={colors.textPrimary} />
                  ) : (
                    <Text style={styles.dangerBtnText}>Sí, descartar</Text>
                  )}
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.actionRow}>
              <Pressable
                onPress={() => setConfirmingDiscard(true)}
                disabled={isDeleting || !shot}
                accessibilityRole="button"
                accessibilityLabel="Descartar toma"
                style={({ pressed }) => [styles.dangerOutlineBtn, pressed && styles.pressed]}
              >
                <TrashIcon size={16} color={colors.danger} />
                <Text style={styles.dangerOutlineText}>Descartar</Text>
              </Pressable>

              <Pressable
                onPress={handleClose}
                accessibilityRole="button"
                accessibilityLabel="Seguir tomando fotos"
                style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
              >
                <Text style={styles.primaryBtnText}>Seguir tomando</Text>
              </Pressable>
            </View>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  metaGroup: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...typography.section,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.caption,
    fontVariant: ['tabular-nums'],
    color: colors.textSecondary,
  },
  closePill: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    backgroundColor: colors.floatingPillBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  poseComparePill: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    backgroundColor: colors.floatingPillBg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  poseComparePillActive: {
    borderColor: colors.floatingPillActiveBorder,
    backgroundColor: colors.floatingPillActiveBg,
  },
  poseCompareText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  poseCompareTextActive: {
    color: colors.accent,
  },
  previewFrame: {
    flex: 1,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    backgroundColor: '#050608',
    overflow: 'hidden',
  },
  previewCanvas: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  comparisonOverlayImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  zoomBadgePill: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.floatingPillActiveBorder,
    backgroundColor: colors.floatingPillStrongBg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  zoomBadgeValue: {
    ...typography.monoMetric,
    color: colors.accent,
  },
  zoomBadgeAction: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  emptyPreview: {
    flex: 1,
    padding: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  emptyTitle: {
    ...typography.section,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  footer: {
    paddingBottom: spacing.sm,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dangerOutlineBtn: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: 'rgba(230, 57, 70, 0.45)',
    backgroundColor: 'rgba(230, 57, 70, 0.12)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  dangerOutlineText: {
    ...typography.caption,
    color: colors.danger,
    fontWeight: '600',
  },
  primaryBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    ...typography.section,
    fontSize: 15,
    color: colors.textOnAccent,
  },
  confirmRow: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  confirmPrompt: {
    ...typography.body,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  confirmActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  neutralBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    backgroundColor: colors.floatingPillBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  neutralBtnText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  dangerBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.md,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerBtnText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  disabledBtn: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.78,
  },
});
