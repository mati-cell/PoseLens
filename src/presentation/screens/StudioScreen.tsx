import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  AdjustSoftLightUseCase,
  type CoachPoseSessionUseCase,
  type CurateBurstSummary,
  type CurateBurstUseCase,
} from '@application/index';
import {
  type CaptureTimerSeconds,
  CaptureTimerPolicy,
  type CoachingFeedback,
  type CuratedShotResult,
  type CurationSessionRecord,
  DEFAULT_SOFT_LIGHT_CONFIG,
  DEFAULT_STUDIO_PREFERENCES,
  OVERLAY_OPACITY_PRESETS,
  OverlayDisplayPolicy,
  type PoseGuide,
  PoseGuideCatalog,
  type ShotCandidate,
  type SoftLightConfig,
  type SoftLightPreset,
  type StudioPreferences,
} from '@domain/index';
import { BurstCurationSheet } from '@presentation/components/BurstCurationSheet';
import { PoseOverlayCanvas } from '@presentation/components/PoseOverlayCanvas';
import { PosePickerModal } from '@presentation/components/PosePickerModal';
import { SessionHistoryModal } from '@presentation/components/SessionHistoryModal';
import { SoftLightOverlay } from '@presentation/components/SoftLightOverlay';
import { StudioOnboardingModal } from '@presentation/components/StudioOnboardingModal';
import {
  colors,
  MIN_TOUCH_TARGET_DP,
  radii,
  spacing,
  typography,
} from '@presentation/theme/tokens';

const DEFAULT_COACH_POLL_INTERVAL_MS = 1200;
const INTENSITY_STEP = 0.15;
const BURST_COUNT_OPTIONS = [2, 4, 6, 8] as const;

export interface StudioScreenProps {
  readonly coachUseCase: CoachPoseSessionUseCase;
  readonly curateBurstUseCase: CurateBurstUseCase;
  readonly renderViewfinder?: () => React.ReactNode;
  readonly onSoftLightChange?: (config: SoftLightConfig) => void;
  readonly onZoomChange?: (zoom: number) => void;
  readonly onHapticCue?: (kind: 'light' | 'success') => void;
  readonly initialPreferences?: StudioPreferences;
  readonly onPreferencesChange?: (preferences: StudioPreferences) => void;
  readonly sessionHistory?: readonly CurationSessionRecord[];
  readonly onRecordSession?: (results: readonly CuratedShotResult[]) => Promise<void>;
  readonly onClearSessionHistory?: () => Promise<void>;
  readonly coachPollIntervalMs?: number;
  readonly onCapturePhotoRequest?: () => Promise<string>;
  readonly onCaptureFrameRequest?: () => Promise<{ base64: string; mimeType: 'image/jpeg' | 'image/png' }>;
  readonly onCaptureBurstRequest?: (
    shotCount: number,
    onShotCaptured?: (current: number, total: number) => void,
  ) => Promise<readonly ShotCandidate[]>;
  readonly onSaveShotRequest?: (uri: string) => Promise<void>;
  readonly onDiscardShotRequest?: (uri: string) => Promise<void>;
  readonly onDiscardBatchRequest?: (uris: readonly string[]) => Promise<number>;
}

const SOFT_LIGHT_PRESETS: readonly { readonly id: SoftLightPreset; readonly label: string }[] = [
  { id: 'WARM', label: 'Cálida' },
  { id: 'GOLDEN_HOUR', label: 'Dorada' },
  { id: 'NEUTRAL', label: 'Neutra' },
  { id: 'COOL', label: 'Fría' },
];

function resolveInitialGuide(selectedPoseId: string | null): PoseGuide | null {
  if (selectedPoseId === null) {
    return null;
  }
  return PoseGuideCatalog.findById(selectedPoseId) ?? PoseGuideCatalog.getDefault();
}

export function StudioScreen({
  coachUseCase,
  curateBurstUseCase,
  renderViewfinder,
  onSoftLightChange,
  onHapticCue,
  initialPreferences = DEFAULT_STUDIO_PREFERENCES,
  onPreferencesChange,
  sessionHistory = [],
  onRecordSession,
  onClearSessionHistory,
  coachPollIntervalMs = DEFAULT_COACH_POLL_INTERVAL_MS,
  onCapturePhotoRequest,
  onCaptureFrameRequest,
  onCaptureBurstRequest,
  onSaveShotRequest,
  onDiscardShotRequest,
  onDiscardBatchRequest,
}: StudioScreenProps): React.JSX.Element {
  const softLightUseCase = useMemo(() => new AdjustSoftLightUseCase(), []);

  const [activeGuide, setActiveGuide] = useState<PoseGuide | null>(() =>
    resolveInitialGuide(initialPreferences.selectedPoseId),
  );
  const [overlayOpacity, setOverlayOpacity] = useState<number>(
    OverlayDisplayPolicy.clampOpacity(initialPreferences.overlayOpacity),
  );
  const [overlayMirrored, setOverlayMirrored] = useState<boolean>(
    initialPreferences.overlayMirrored,
  );
  const [softLight, setSoftLight] = useState<SoftLightConfig>(DEFAULT_SOFT_LIGHT_CONFIG);
  const [voiceEnabled, setVoiceEnabled] = useState(initialPreferences.voiceEnabled);
  const [showGrid, setShowGrid] = useState(initialPreferences.showGrid);
  const [showPoseOverlay, setShowPoseOverlay] = useState(true);
  const [timerSeconds, setTimerSeconds] = useState<CaptureTimerSeconds>(
    initialPreferences.timerSeconds,
  );
  const [liveCoachActive, setLiveCoachActive] = useState(false);
  const [burstCount, setBurstCount] = useState<number>(initialPreferences.burstCount);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean>(
    initialPreferences.hasCompletedOnboarding,
  );

  const [onboardingVisible, setOnboardingVisible] = useState<boolean>(
    !initialPreferences.hasCompletedOnboarding,
  );
  const [historyVisible, setHistoryVisible] = useState(false);
  const [posePickerVisible, setPosePickerVisible] = useState(false);
  const [curationModalVisible, setCurationModalVisible] = useState(false);

  const [countdownRemaining, setCountdownRemaining] = useState<number | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [shutterFlashVisible, setShutterFlashVisible] = useState(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  const [feedback, setFeedback] = useState<CoachingFeedback | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);
  const isAnalyzingRef = useRef(false);

  const [burstSummary, setBurstSummary] = useState<CurateBurstSummary | null>(null);
  const [burstShotsById, setBurstShotsById] = useState<Readonly<Record<string, ShotCandidate>>>({});
  const [savedShotIds, setSavedShotIds] = useState<Set<string>>(() => new Set());
  const [isCurating, setIsCurating] = useState(false);
  const [isCapturingPhoto, setIsCapturingPhoto] = useState(false);
  const [curationError, setCurationError] = useState<string | null>(null);

  const triggerShutterFlash = useCallback(() => {
    setShutterFlashVisible(true);
    setTimeout(() => setShutterFlashVisible(false), 110);
  }, []);

  const showTransientStatus = useCallback((message: string) => {
    setStatusToast(message);
    setTimeout(() => setStatusToast((prev) => (prev === message ? null : prev)), 2400);
  }, []);

  useEffect(() => {
    onPreferencesChange?.({
      voiceEnabled,
      showGrid,
      timerSeconds,
      burstCount,
      hasCompletedOnboarding,
      subjectGender: initialPreferences.subjectGender,
      overlayOpacity,
      overlayMirrored,
      selectedPoseId: activeGuide?.id ?? null,
    });
  }, [
    activeGuide?.id,
    burstCount,
    hasCompletedOnboarding,
    initialPreferences.subjectGender,
    onPreferencesChange,
    overlayMirrored,
    overlayOpacity,
    showGrid,
    timerSeconds,
    voiceEnabled,
  ]);

  const cancelCountdown = useCallback(() => {
    if (countdownTimerRef.current !== null) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setCountdownRemaining(null);
  }, []);

  useEffect(() => () => cancelCountdown(), [cancelCountdown]);

  const runWithCountdown = useCallback(
    (action: () => Promise<void>) => {
      if (timerSeconds === 0) {
        void action();
        return;
      }

      cancelCountdown();
      let remaining: number = timerSeconds;
      setCountdownRemaining(remaining);
      onHapticCue?.('light');

      countdownTimerRef.current = setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          cancelCountdown();
          void action();
          return;
        }
        setCountdownRemaining(remaining);
      }, 1000);
    },
    [cancelCountdown, onHapticCue, timerSeconds],
  );

  const updateSoftLight = useCallback(
    (updater: (prev: SoftLightConfig) => SoftLightConfig) => {
      setSoftLight((prev) => {
        const next = updater(prev);
        onSoftLightChange?.(next);
        return next;
      });
    },
    [onSoftLightChange],
  );

  const handleAnalyzeFrame = useCallback(async (): Promise<void> => {
    if (!onCaptureFrameRequest) {
      setCoachError('Conecta la cámara para analizar el encuadre.');
      setLiveCoachActive(false);
      return;
    }

    if (isAnalyzingRef.current) {
      return;
    }

    isAnalyzingRef.current = true;
    setIsAnalyzing(true);
    setCoachError(null);
    try {
      const frame = await onCaptureFrameRequest();
      const input =
        activeGuide === null
          ? {
              frameBase64: frame.base64,
              mimeType: frame.mimeType,
              speakInstruction: voiceEnabled,
            }
          : {
              frameBase64: frame.base64,
              mimeType: frame.mimeType,
              activeGuide,
              speakInstruction: voiceEnabled,
            };

      const result = await coachUseCase.executeSequenced(input);
      if (result) {
        setFeedback(result);
        if (result.urgency === 'CAPTURE_NOW') {
          onHapticCue?.('success');
        }
      }
    } catch (error) {
      setCoachError(error instanceof Error ? error.message : 'No se pudo analizar la toma.');
    } finally {
      isAnalyzingRef.current = false;
      setIsAnalyzing(false);
    }
  }, [activeGuide, coachUseCase, onCaptureFrameRequest, onHapticCue, voiceEnabled]);

  useEffect(() => {
    if (!liveCoachActive) {
      setFeedback(null);
      setCoachError(null);
      return;
    }

    void handleAnalyzeFrame();
    const timer = setInterval(() => {
      void handleAnalyzeFrame();
    }, coachPollIntervalMs);

    return () => clearInterval(timer);
  }, [coachPollIntervalMs, handleAnalyzeFrame, liveCoachActive]);

  const handleSinglePhoto = async (): Promise<void> => {
    if (!onCapturePhotoRequest) {
      showTransientStatus('Cámara lista (sin controlador de guardado).');
      return;
    }

    setIsCapturingPhoto(true);
    try {
      triggerShutterFlash();
      onHapticCue?.('light');
      await onCapturePhotoRequest();
      onHapticCue?.('success');
      showTransientStatus('Foto guardada en galería.');
    } catch (error) {
      showTransientStatus(
        error instanceof Error ? error.message : 'No se pudo guardar la foto.',
      );
    } finally {
      setIsCapturingPhoto(false);
    }
  };

  const handleCurateBurst = async (): Promise<void> => {
    if (!onCaptureBurstRequest) {
      setCurationError('Captura una ráfaga de 2 a 10 fotos para iniciar la curaduría.');
      setCurationModalVisible(true);
      return;
    }

    setIsCurating(true);
    setCurationError(null);
    showTransientStatus(`Capturando 1/${burstCount}…`);

    try {
      const shots = await onCaptureBurstRequest(burstCount, (current, total) => {
        triggerShutterFlash();
        onHapticCue?.('light');
        showTransientStatus(
          current < total ? `Capturando ${current + 1}/${total}…` : 'Evaluando ráfaga…',
        );
      });

      const map: Record<string, ShotCandidate> = {};
      for (const shot of shots) {
        map[shot.id] = shot;
      }

      const summary = await curateBurstUseCase.execute(shots);
      setBurstShotsById(map);
      setBurstSummary(summary);
      setSavedShotIds(new Set());
      setCurationModalVisible(true);
      onHapticCue?.('success');

      if (onRecordSession) {
        void onRecordSession(summary.results);
      }
    } catch (error) {
      setCurationError(error instanceof Error ? error.message : 'No se pudo curar la ráfaga.');
      setCurationModalVisible(true);
    } finally {
      setIsCurating(false);
    }
  };

  const handleSaveShot = async (shotId: string, uri: string): Promise<void> => {
    try {
      if (onSaveShotRequest) {
        await onSaveShotRequest(uri);
      }
      setSavedShotIds((prev) => new Set(prev).add(shotId));
      onHapticCue?.('success');
    } catch (error) {
      setCurationError(error instanceof Error ? error.message : 'No se pudo guardar la toma.');
    }
  };

  const handleCleanDeletedShots = async (): Promise<void> => {
    if (!burstSummary) {
      return;
    }
    const deletedIds = new Set(burstSummary.deleteShots.map((s) => s.shotId));
    const uris = burstSummary.deleteShots
      .map((s) => burstShotsById[s.shotId]?.uri)
      .filter((uri): uri is string => typeof uri === 'string');

    try {
      if (onDiscardBatchRequest && uris.length > 0) {
        await onDiscardBatchRequest(uris);
      }
      setBurstSummary((prev) => {
        if (!prev) {
          return prev;
        }
        const remaining = prev.results.filter((item) => !deletedIds.has(item.shotId));
        return {
          results: remaining,
          postShots: remaining.filter((item) => item.category === 'POST'),
          keepShots: remaining.filter((item) => item.category === 'KEEP'),
          deleteShots: [],
        };
      });
    } catch (error) {
      setCurationError(error instanceof Error ? error.message : 'No se pudieron limpiar las tomas.');
    }
  };

  const handleDiscardShot = async (shotId: string, uri: string): Promise<void> => {
    try {
      if (onDiscardShotRequest) {
        await onDiscardShotRequest(uri);
      }
      setBurstSummary((prev) => {
        if (!prev) {
          return prev;
        }
        const remaining = prev.results.filter((item) => item.shotId !== shotId);
        return {
          results: remaining,
          postShots: remaining.filter((item) => item.category === 'POST'),
          keepShots: remaining.filter((item) => item.category === 'KEEP'),
          deleteShots: remaining.filter((item) => item.category === 'DELETE'),
        };
      });
    } catch (error) {
      setCurationError(error instanceof Error ? error.message : 'No se pudo eliminar la toma.');
    }
  };

  const nextBurstCount = (): void => {
    const idx = BURST_COUNT_OPTIONS.indexOf(burstCount as (typeof BURST_COUNT_OPTIONS)[number]);
    const next = BURST_COUNT_OPTIONS[(idx + 1) % BURST_COUNT_OPTIONS.length] ?? 4;
    setBurstCount(next);
    onHapticCue?.('light');
  };

  return (
    <SafeAreaView style={styles.screen}>
      {/* Top Bar: quick camera utilities + optional secondary AI tools */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.topBarScroll}
        contentContainerStyle={styles.topBarContent}
      >
        <Text style={styles.brandTitle}>PoseLens</Text>

        <Pressable
          onPress={() => {
            setTimerSeconds((prev) => CaptureTimerPolicy.nextOption(prev));
            onHapticCue?.('light');
          }}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.chip,
            timerSeconds > 0 && styles.chipActive,
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.chipText, timerSeconds > 0 && styles.chipTextActive]}>
            {timerSeconds > 0 ? `Timer ${timerSeconds}s` : 'Timer'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setShowGrid((prev) => !prev)}
          accessibilityRole="switch"
          accessibilityState={{ checked: showGrid }}
          style={({ pressed }) => [
            styles.chip,
            showGrid && styles.chipActive,
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.chipText, showGrid && styles.chipTextActive]}>Rejilla</Text>
        </Pressable>

        <Pressable
          onPress={() => updateSoftLight((prev) => softLightUseCase.toggle(prev))}
          accessibilityRole="switch"
          accessibilityState={{ checked: softLight.enabled }}
          style={({ pressed }) => [
            styles.chip,
            softLight.enabled && styles.chipActive,
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.chipText, softLight.enabled && styles.chipTextActive]}>
            {softLight.enabled ? 'Luz: Sí' : 'Luz suave'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setLiveCoachActive((prev) => !prev)}
          accessibilityRole="switch"
          accessibilityState={{ checked: liveCoachActive }}
          style={({ pressed }) => [
            styles.chip,
            liveCoachActive && styles.chipActive,
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.chipText, liveCoachActive && styles.chipTextActive]}>
            {liveCoachActive ? 'Coach IA: Sí' : 'Coach IA'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setVoiceEnabled((prev) => !prev)}
          accessibilityRole="switch"
          accessibilityState={{ checked: voiceEnabled }}
          style={({ pressed }) => [
            styles.chip,
            voiceEnabled && styles.chipActive,
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.chipText, voiceEnabled && styles.chipTextActive]}>
            {voiceEnabled ? 'Voz: Sí' : 'Voz'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setHistoryVisible(true)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
        >
          <Text style={styles.chipText}>Historial</Text>
        </Pressable>

        <Pressable
          onPress={() => setOnboardingVisible(true)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
        >
          <Text style={styles.chipText}>Guía</Text>
        </Pressable>
      </ScrollView>

      {/* Primary Full-Height Viewfinder with Adjustable Pose Overlay */}
      <View style={styles.viewfinder}>
        {renderViewfinder ? renderViewfinder() : null}
        <PoseOverlayCanvas
          guide={activeGuide}
          showGrid={showGrid}
          showOverlay={showPoseOverlay}
          overlayOpacity={overlayOpacity}
          overlayMirrored={overlayMirrored}
          coachingFeedback={feedback}
          isAnalyzing={isAnalyzing}
          coachError={coachError}
          liveCoachActive={liveCoachActive}
        />
        <SoftLightOverlay config={softLight} />

        {shutterFlashVisible ? <View pointerEvents="none" style={styles.shutterFlash} /> : null}

        {statusToast ? (
          <View style={styles.statusToast}>
            <Text style={styles.statusToastText}>{statusToast}</Text>
          </View>
        ) : null}

        {countdownRemaining !== null ? (
          <Pressable
            onPress={cancelCountdown}
            accessibilityRole="button"
            accessibilityLabel="Cancelar temporizador"
            accessibilityLiveRegion="assertive"
            style={styles.countdownOverlay}
          >
            <Text style={styles.countdownNumber}>{countdownRemaining}</Text>
            <Text style={styles.countdownHint}>Toca para cancelar</Text>
          </Pressable>
        ) : null}
      </View>

      {/* Compact Soft Light Controls (only when enabled) */}
      {softLight.enabled ? (
        <View style={styles.softLightStrip}>
          {SOFT_LIGHT_PRESETS.map((preset) => {
            const selected = softLight.preset === preset.id;
            return (
              <Pressable
                key={preset.id}
                onPress={() =>
                  updateSoftLight((prev) => softLightUseCase.applyPreset(prev, preset.id))
                }
                style={({ pressed }) => [
                  styles.presetChip,
                  selected && styles.presetChipActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.presetText, selected && styles.presetTextActive]}>
                  {preset.label}
                </Text>
              </Pressable>
            );
          })}
          <Pressable
            onPress={() =>
              updateSoftLight((prev) =>
                softLightUseCase.setIntensity(prev, prev.intensity - INTENSITY_STEP),
              )
            }
            accessibilityLabel="Disminuir brillo"
            style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
          >
            <Text style={styles.stepBtnText}>−</Text>
          </Pressable>
          <Text style={styles.intensityValue}>{Math.round(softLight.intensity * 100)}%</Text>
          <Pressable
            onPress={() =>
              updateSoftLight((prev) =>
                softLightUseCase.setIntensity(prev, prev.intensity + INTENSITY_STEP),
              )
            }
            accessibilityLabel="Aumentar brillo"
            style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
          >
            <Text style={styles.stepBtnText}>+</Text>
          </Pressable>
        </View>
      ) : null}

      {/* Quick Overlay Controls: Opacity Presets, Mirror Horizontal, Visibility */}
      <View style={styles.overlayControlsRow}>
        <View style={styles.opacityGroup}>
          <Text style={styles.controlLabel}>Opacidad</Text>
          {OVERLAY_OPACITY_PRESETS.map((preset) => {
            const selected = Math.abs(overlayOpacity - preset) < 0.05;
            return (
              <Pressable
                key={preset}
                onPress={() => {
                  setOverlayOpacity(preset);
                  setShowPoseOverlay(true);
                  onHapticCue?.('light');
                }}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                style={({ pressed }) => [
                  styles.opacityBtn,
                  selected && styles.opacityBtnActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.opacityText, selected && styles.opacityTextActive]}>
                  {Math.round(preset * 100)}%
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={() => {
            setOverlayMirrored((prev) => OverlayDisplayPolicy.toggleMirror(prev));
            onHapticCue?.('light');
          }}
          accessibilityRole="switch"
          accessibilityState={{ checked: overlayMirrored }}
          accessibilityLabel="Espejar pose horizontalmente"
          style={({ pressed }) => [
            styles.mirrorBtn,
            overlayMirrored && styles.mirrorBtnActive,
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.mirrorText, overlayMirrored && styles.mirrorTextActive]}>
            Espejar
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setShowPoseOverlay((prev) => !prev)}
          accessibilityRole="switch"
          accessibilityState={{ checked: showPoseOverlay }}
          style={({ pressed }) => [
            styles.mirrorBtn,
            !showPoseOverlay && styles.mirrorBtnDim,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.mirrorText}>{showPoseOverlay ? 'Ocultar' : 'Mostrar'}</Text>
        </Pressable>
      </View>

      {/* Clean Shutter Deck */}
      <View style={styles.bottomDeck}>
        <View style={styles.shutterDeck}>
          <Pressable
            onPress={() => setPosePickerVisible(true)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.poseButton, pressed && styles.pressed]}
          >
            <Text style={styles.poseButtonTag}>Cambiar pose</Text>
            <Text style={styles.poseButtonLabel} numberOfLines={1}>
              {activeGuide ? activeGuide.title : 'Cámara limpia'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => runWithCountdown(handleSinglePhoto)}
            disabled={isCapturingPhoto || isCurating}
            accessibilityRole="button"
            accessibilityLabel="Tomar foto"
            style={({ pressed }) => [
              styles.shutterButton,
              (isCapturingPhoto || isCurating) && styles.shutterButtonBusy,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.shutterInner} />
          </Pressable>

          <View style={styles.rightDeckActions}>
            <Pressable
              onPress={() => runWithCountdown(handleCurateBurst)}
              disabled={isCurating}
              accessibilityRole="button"
              accessibilityLabel={`Capturar ráfaga Best Shots de ${burstCount} fotos`}
              style={({ pressed }) => [styles.smallActionBtn, pressed && styles.pressed]}
            >
              <Text style={styles.smallActionText}>
                {isCurating ? '…' : `Ráfaga ${burstCount}×`}
              </Text>
            </Pressable>

            <Pressable
              onPress={nextBurstCount}
              accessibilityRole="button"
              accessibilityLabel="Cambiar cantidad de fotos por ráfaga"
              style={({ pressed }) => [styles.smallActionBtn, pressed && styles.pressed]}
            >
              <Text style={styles.smallActionText}>{burstCount} fotos</Text>
            </Pressable>

            {burstSummary ? (
              <Pressable
                onPress={() => setCurationModalVisible(true)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.resultsChip, pressed && styles.pressed]}
              >
                <Text style={styles.resultsChipText}>Best Shots</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>

      {/* Modals */}
      <PosePickerModal
        visible={posePickerVisible}
        activeGuide={activeGuide}
        onSelectGuide={(guide) => {
          setActiveGuide(guide);
          setShowPoseOverlay(true);
        }}
        onClose={() => setPosePickerVisible(false)}
      />

      <Modal
        visible={curationModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setCurationModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.resultsSheet}>
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsTitle}>Best Shots</Text>
              <Pressable
                onPress={() => setCurationModalVisible(false)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.closeResultsBtn, pressed && styles.pressed]}
              >
                <Text style={styles.closeResultsText}>Cerrar</Text>
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <BurstCurationSheet
                summary={burstSummary}
                shotsById={burstShotsById}
                savedShotIds={savedShotIds}
                isCurating={isCurating}
                errorMessage={curationError}
                onRetry={() => void handleCurateBurst()}
                onSaveShot={(shotId, uri) => void handleSaveShot(shotId, uri)}
                onDiscardShot={(shotId, uri) => void handleDiscardShot(shotId, uri)}
                onCleanDeletedShots={() => void handleCleanDeletedShots()}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      <StudioOnboardingModal
        visible={onboardingVisible}
        onComplete={() => {
          setOnboardingVisible(false);
          setHasCompletedOnboarding(true);
        }}
      />

      <SessionHistoryModal
        visible={historyVisible}
        records={sessionHistory}
        onClose={() => setHistoryVisible(false)}
        onClearHistory={() => {
          if (onClearSessionHistory) {
            void onClearSessionHistory();
          }
        }}
      />
    </SafeAreaView>
  );
}

const ANDROID_TOP_INSET =
  Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + spacing.sm : spacing.sm;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: ANDROID_TOP_INSET,
  },
  topBarScroll: {
    flexGrow: 0,
    maxHeight: 54,
  },
  topBarContent: {
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    gap: spacing.xs,
  },
  brandTitle: {
    ...typography.section,
    color: colors.textPrimary,
    marginRight: spacing.xs,
  },
  chip: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  chipActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  chipText: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  chipTextActive: {
    color: colors.textOnAccent,
  },
  viewfinder: {
    flex: 1,
    marginHorizontal: spacing.sm,
    marginTop: spacing.xs,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    overflow: 'hidden',
  },
  shutterFlash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
  },
  statusToast: {
    position: 'absolute',
    bottom: spacing.md,
    alignSelf: 'center',
    backgroundColor: 'rgba(11, 13, 18, 0.86)',
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.accent,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  statusToastText: {
    ...typography.caption,
    color: colors.accent,
  },
  countdownOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(11, 13, 18, 0.56)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  countdownNumber: {
    fontSize: 64,
    lineHeight: 72,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    color: colors.accent,
  },
  countdownHint: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  softLightStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    gap: spacing.xs,
  },
  presetChip: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetChipActive: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceElevated,
  },
  presetText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  presetTextActive: {
    color: colors.accent,
  },
  stepBtn: {
    minWidth: MIN_TOUCH_TARGET_DP,
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: {
    ...typography.section,
    color: colors.textPrimary,
  },
  intensityValue: {
    ...typography.monoMetric,
    color: colors.textPrimary,
    minWidth: 38,
    textAlign: 'center',
  },
  overlayControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    gap: spacing.xs,
  },
  opacityGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  controlLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  opacityBtn: {
    minWidth: MIN_TOUCH_TARGET_DP,
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  opacityBtnActive: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceElevated,
  },
  opacityText: {
    ...typography.monoMetric,
    fontSize: 11,
    color: colors.textSecondary,
  },
  opacityTextActive: {
    color: colors.accent,
  },
  mirrorBtn: {
    minWidth: MIN_TOUCH_TARGET_DP,
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mirrorBtnActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  mirrorBtnDim: {
    opacity: 0.65,
  },
  mirrorText: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  mirrorTextActive: {
    color: colors.textOnAccent,
  },
  bottomDeck: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  shutterDeck: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  poseButton: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  poseButtonTag: {
    ...typography.caption,
    fontSize: 10,
    color: colors.accent,
  },
  poseButtonLabel: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  shutterButton: {
    width: 68,
    height: 68,
    borderRadius: radii.pill,
    borderWidth: 3,
    borderColor: colors.textPrimary,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterButtonBusy: {
    opacity: 0.55,
  },
  shutterInner: {
    width: '100%',
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: colors.textPrimary,
  },
  rightDeckActions: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: spacing.xs,
  },
  smallActionBtn: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceElevated,
    justifyContent: 'center',
  },
  smallActionText: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  resultsChip: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.success,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  resultsChipText: {
    ...typography.caption,
    color: colors.success,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(11, 13, 18, 0.84)',
    padding: spacing.md,
    justifyContent: 'flex-end',
  },
  resultsSheet: {
    maxHeight: '85%',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resultsTitle: {
    ...typography.title,
    color: colors.textPrimary,
  },
  closeResultsBtn: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  closeResultsText: {
    ...typography.caption,
    color: colors.accent,
  },
  pressed: {
    opacity: 0.85,
  },
});
