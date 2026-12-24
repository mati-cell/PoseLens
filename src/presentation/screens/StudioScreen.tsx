import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Image,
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
  CAMERA_ZOOM_PRESETS,
  type CameraFlashMode,
  CameraFlashPolicy,
  type CameraShotPlan,
  type CameraZoomPreset,
  type CaptureTimerSeconds,
  type CoachingFeedback,
  type CuratedShotResult,
  type CurationSessionRecord,
  DEFAULT_CONTROLS_VISIBLE,
  DEFAULT_SOFT_LIGHT_CONFIG,
  DEFAULT_STUDIO_PREFERENCES,
  FavoritePosesPolicy,
  type GeminiKeyStatus,
  type HorizonSensorPort,
  type IntervalCountdownPhase,
  type IntervalGapSeconds,
  type IntervalometerConfig,
  IntervalometerPolicy,
  type IntervalShotCount,
  type LastCapturedShot,
  LastShotReviewPolicy,
  OverlayDisplayPolicy,
  type PoseGuide,
  type PoseGuideId,
  PoseGuideCatalog,
  PoseNavigationPolicy,
  type ShotCandidate,
  ShotPlanPolicy,
  type SoftLightConfig,
  type SoftLightPreset,
  StudioChromeVisibilityPolicy,
  type StudioPreferences,
} from '@domain/index';
import { BurstCurationSheet } from '@presentation/components/BurstCurationSheet';
import { CompositionGridOverlay } from '@presentation/components/CompositionGridOverlay';
import { GeminiKeyModal } from '@presentation/components/GeminiKeyModal';
import { HorizonLevelIndicator } from '@presentation/components/HorizonLevelIndicator';
import { LastShotReviewModal } from '@presentation/components/LastShotReviewModal';
import { OpacityDialControl } from '@presentation/components/OpacityDialControl';
import { PoseOverlayCanvas } from '@presentation/components/PoseOverlayCanvas';
import { PosePickerModal } from '@presentation/components/PosePickerModal';
import { SessionHistoryModal } from '@presentation/components/SessionHistoryModal';
import { SoftLightOverlay } from '@presentation/components/SoftLightOverlay';
import {
  CameraSwitchIcon,
  EyeIcon,
  FlashIcon,
  FlipIcon,
  HeartIcon,
} from '@presentation/components/StudioIcons';
import { StudioOnboardingModal } from '@presentation/components/StudioOnboardingModal';
import { StudioToolsModal } from '@presentation/components/StudioToolsModal';
import { StudioTopHudBar } from '@presentation/components/StudioTopHudBar';
import { TimerSettingsModal } from '@presentation/components/TimerSettingsModal';
import { useHorizonLevel } from '@presentation/hooks/useHorizonLevel';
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
const CHROME_FADE_MS = 180;
const DEFAULT_UNCONFIGURED_KEY_STATUS: GeminiKeyStatus = {
  configured: false,
  source: 'NONE',
  maskedPreview: null,
};

interface CountdownDisplayState {
  readonly remainingSeconds: number;
  readonly shotNumber: number;
  readonly totalShots: number;
  readonly phase: IntervalCountdownPhase;
}

function isMissingGeminiKeyError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { readonly code?: unknown }).code === 'MISSING_GEMINI_API_KEY'
  );
}

export interface StudioScreenProps {
  readonly coachUseCase: CoachPoseSessionUseCase;
  readonly curateBurstUseCase: CurateBurstUseCase;
  readonly renderViewfinder?: () => React.ReactNode;
  readonly cameraFacing?: 'front' | 'back';
  readonly onToggleCameraFacing?: () => void;
  readonly onFlashModeChange?: (mode: CameraFlashMode) => void;
  readonly onSoftLightChange?: (config: SoftLightConfig) => void;
  readonly onZoomChange?: (zoom: number) => void;
  readonly onHapticCue?: (kind: 'light' | 'success') => void;
  readonly horizonSensor?: HorizonSensorPort | undefined;
  readonly initialPreferences?: StudioPreferences;
  readonly onPreferencesChange?: (preferences: StudioPreferences) => void;
  readonly sessionHistory?: readonly CurationSessionRecord[];
  readonly geminiKeyStatus?: GeminiKeyStatus;
  readonly onSaveGeminiKey?: (rawKey: string) => Promise<void>;
  readonly onClearGeminiKey?: () => Promise<void>;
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
  cameraFacing = 'front',
  onToggleCameraFacing,
  onFlashModeChange,
  onSoftLightChange,
  onZoomChange,
  onHapticCue,
  horizonSensor,
  initialPreferences = DEFAULT_STUDIO_PREFERENCES,
  onPreferencesChange,
  sessionHistory = [],
  geminiKeyStatus = DEFAULT_UNCONFIGURED_KEY_STATUS,
  onSaveGeminiKey,
  onClearGeminiKey,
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
  const [favoritePoseIds, setFavoritePoseIds] = useState<readonly PoseGuideId[]>(() =>
    FavoritePosesPolicy.sanitizeFavoritePoseIds(initialPreferences.favoritePoseIds),
  );
  const [overlayOpacity, setOverlayOpacity] = useState<number>(
    OverlayDisplayPolicy.clampOpacity(initialPreferences.overlayOpacity),
  );
  const [overlayMirrored, setOverlayMirrored] = useState<boolean>(
    initialPreferences.overlayMirrored,
  );
  const [flashMode, setFlashMode] = useState<CameraFlashMode>(() =>
    CameraFlashPolicy.sanitize(initialPreferences.flashMode),
  );
  const [zoomPreset, setZoomPreset] = useState<CameraZoomPreset>(CAMERA_ZOOM_PRESETS[0]!);
  const [softLight, setSoftLight] = useState<SoftLightConfig>(DEFAULT_SOFT_LIGHT_CONFIG);
  const [voiceEnabled, setVoiceEnabled] = useState(initialPreferences.voiceEnabled);
  const [showCompositionGrid, setShowCompositionGrid] = useState<boolean>(
    initialPreferences.showCompositionGrid,
  );
  const [showPoseOverlay, setShowPoseOverlay] = useState(true);
  const [timerSeconds, setTimerSeconds] = useState<CaptureTimerSeconds>(
    initialPreferences.timerSeconds,
  );
  const [intervalShotCount, setIntervalShotCount] = useState<IntervalShotCount>(() =>
    IntervalometerPolicy.sanitizeShotCount(initialPreferences.intervalShotCount),
  );
  const [intervalSeconds, setIntervalSeconds] = useState<IntervalGapSeconds>(() =>
    IntervalometerPolicy.sanitizeIntervalSeconds(initialPreferences.intervalSeconds),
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
  const [toolsVisible, setToolsVisible] = useState(false);
  const [timerSettingsVisible, setTimerSettingsVisible] = useState(false);
  const [curationModalVisible, setCurationModalVisible] = useState(false);
  const [lastShotReviewVisible, setLastShotReviewVisible] = useState(false);
  const [geminiKeyModalVisible, setGeminiKeyModalVisible] = useState(false);
  const [geminiKeyPromptReason, setGeminiKeyPromptReason] = useState<string | null>(null);

  const [lastCapturedShot, setLastCapturedShot] = useState<LastCapturedShot | null>(null);
  const [isDiscardingLastShot, setIsDiscardingLastShot] = useState(false);

  const [countdownDisplay, setCountdownDisplay] = useState<CountdownDisplayState | null>(null);
  const sequenceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const waitResolverRef = useRef<((completed: boolean) => void) | null>(null);
  const sequenceCancelledRef = useRef(false);

  const [shutterFlashVisible, setShutterFlashVisible] = useState(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [reduceMotionEnabled, setReduceMotionEnabled] = useState(false);
  const [controlsVisible, setControlsVisible] = useState<boolean>(DEFAULT_CONTROLS_VISIBLE);
  const horizonState = useHorizonLevel(horizonSensor, onHapticCue);
  const shutterScale = useRef(new Animated.Value(1)).current;
  const chromeOpacity = useRef(
    new Animated.Value(DEFAULT_CONTROLS_VISIBLE ? 1 : 0),
  ).current;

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

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) {
        setReduceMotionEnabled(enabled);
      }
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      setReduceMotionEnabled(enabled);
    });
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  const triggerShutterFlash = useCallback(() => {
    setShutterFlashVisible(true);
    setTimeout(() => setShutterFlashVisible(false), 110);
  }, []);

  const showTransientStatus = useCallback((message: string) => {
    setStatusToast(message);
    setTimeout(() => setStatusToast((prev) => (prev === message ? null : prev)), 2400);
  }, []);

  const intervalConfig = useMemo<IntervalometerConfig>(
    () => ({
      leadInSeconds: timerSeconds,
      shotCount: intervalShotCount,
      intervalSeconds,
    }),
    [intervalSeconds, intervalShotCount, timerSeconds],
  );

  useEffect(() => {
    onPreferencesChange?.({
      voiceEnabled,
      showCompositionGrid,
      timerSeconds,
      intervalShotCount,
      intervalSeconds,
      burstCount,
      hasCompletedOnboarding,
      subjectGender: initialPreferences.subjectGender,
      overlayOpacity,
      overlayMirrored,
      flashMode,
      selectedPoseId: activeGuide?.id ?? null,
      favoritePoseIds,
    });
  }, [
    activeGuide?.id,
    burstCount,
    favoritePoseIds,
    flashMode,
    hasCompletedOnboarding,
    initialPreferences.subjectGender,
    intervalSeconds,
    intervalShotCount,
    onPreferencesChange,
    overlayMirrored,
    overlayOpacity,
    showCompositionGrid,
    timerSeconds,
    voiceEnabled,
  ]);

  const cancelCountdown = useCallback(() => {
    sequenceCancelledRef.current = true;
    if (sequenceTimeoutRef.current !== null) {
      clearTimeout(sequenceTimeoutRef.current);
      sequenceTimeoutRef.current = null;
    }
    if (waitResolverRef.current) {
      const resolve = waitResolverRef.current;
      waitResolverRef.current = null;
      resolve(false);
    }
    setCountdownDisplay(null);
  }, []);

  useEffect(() => () => cancelCountdown(), [cancelCountdown]);

  const effectiveControlsVisible = StudioChromeVisibilityPolicy.resolveEffectiveVisibility(
    controlsVisible,
    {
      posePickerOpen: posePickerVisible || toolsVisible || timerSettingsVisible,
      countdownActive: countdownDisplay !== null,
      isCapturing: isCapturingPhoto || isCurating,
    },
  );

  useEffect(() => {
    if (reduceMotionEnabled) {
      chromeOpacity.setValue(effectiveControlsVisible ? 1 : 0);
      return;
    }
    Animated.timing(chromeOpacity, {
      toValue: effectiveControlsVisible ? 1 : 0,
      duration: CHROME_FADE_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [chromeOpacity, effectiveControlsVisible, reduceMotionEnabled]);

  const handleToggleCleanPreview = useCallback(() => {
    setControlsVisible((prev) => StudioChromeVisibilityPolicy.toggleControlsVisibility(prev));
    onHapticCue?.('light');
  }, [onHapticCue]);

  const handleOpenPosePicker = useCallback(() => {
    setControlsVisible((prev) =>
      StudioChromeVisibilityPolicy.ensureVisibleOnAction(prev, { posePickerOpen: true }),
    );
    setPosePickerVisible(true);
  }, []);

  const handleOpenTools = useCallback(() => {
    setControlsVisible((prev) =>
      StudioChromeVisibilityPolicy.ensureVisibleOnAction(prev, { posePickerOpen: true }),
    );
    setToolsVisible(true);
    onHapticCue?.('light');
  }, [onHapticCue]);

  const handleOpenTimerSettings = useCallback(() => {
    setControlsVisible((prev) =>
      StudioChromeVisibilityPolicy.ensureVisibleOnAction(prev, { posePickerOpen: true }),
    );
    setTimerSettingsVisible(true);
    onHapticCue?.('light');
  }, [onHapticCue]);

  const handleIntervalConfigChange = useCallback(
    (next: IntervalometerConfig) => {
      setTimerSeconds(next.leadInSeconds);
      setIntervalShotCount(next.shotCount);
      setIntervalSeconds(next.intervalSeconds);
      onHapticCue?.('light');
    },
    [onHapticCue],
  );

  const waitCountdownSeconds = useCallback(
    (
      seconds: number,
      shotNumber: number,
      totalShots: number,
      phase: IntervalCountdownPhase,
    ): Promise<boolean> => {
      if (seconds <= 0) {
        return Promise.resolve(true);
      }

      setControlsVisible((prev) =>
        StudioChromeVisibilityPolicy.ensureVisibleOnAction(prev, { countdownActive: true }),
      );

      return new Promise<boolean>((resolve) => {
        waitResolverRef.current = resolve;
        let remaining = seconds;
        setCountdownDisplay({
          remainingSeconds: remaining,
          shotNumber,
          totalShots,
          phase,
        });
        onHapticCue?.('light');

        const scheduleNextTick = (): void => {
          sequenceTimeoutRef.current = setTimeout(() => {
            if (sequenceCancelledRef.current) {
              return;
            }
            remaining -= 1;
            if (remaining <= 0) {
              sequenceTimeoutRef.current = null;
              const pendingResolve = waitResolverRef.current;
              waitResolverRef.current = null;
              pendingResolve?.(true);
              return;
            }
            setCountdownDisplay({
              remainingSeconds: remaining,
              shotNumber,
              totalShots,
              phase,
            });
            scheduleNextTick();
          }, 1000);
        };

        scheduleNextTick();
      });
    },
    [onHapticCue],
  );

  const runBurstWithLeadIn = useCallback(
    async (action: () => Promise<void>): Promise<void> => {
      if (timerSeconds === 0) {
        await action();
        return;
      }

      cancelCountdown();
      sequenceCancelledRef.current = false;
      const proceeded = await waitCountdownSeconds(timerSeconds, 1, 1, 'LEAD_IN');
      setCountdownDisplay(null);
      if (proceeded && !sequenceCancelledRef.current) {
        await action();
      }
    },
    [cancelCountdown, timerSeconds, waitCountdownSeconds],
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

  const openGeminiKeyPrompt = useCallback(
    (reason: string | null) => {
      setControlsVisible((prev) =>
        StudioChromeVisibilityPolicy.ensureVisibleOnAction(prev, { posePickerOpen: true }),
      );
      setGeminiKeyPromptReason(reason);
      setGeminiKeyModalVisible(true);
      onHapticCue?.('light');
    },
    [onHapticCue],
  );

  const handleToggleLiveCoach = useCallback(() => {
    if (!liveCoachActive && onSaveGeminiKey && !geminiKeyStatus.configured) {
      setToolsVisible(false);
      openGeminiKeyPrompt(
        'Configura tu clave gratuita de Google Gemini para activar Coach IA en vivo.',
      );
      return;
    }
    setLiveCoachActive((prev) => !prev);
    onHapticCue?.('light');
  }, [geminiKeyStatus.configured, liveCoachActive, onHapticCue, onSaveGeminiKey, openGeminiKeyPrompt]);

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
      if (isMissingGeminiKeyError(error)) {
        setLiveCoachActive(false);
        openGeminiKeyPrompt(
          'Configura tu clave de Google Gemini para recibir instrucciones de Coach IA en vivo.',
        );
      } else {
        setCoachError(error instanceof Error ? error.message : 'No se pudo analizar la toma.');
      }
    } finally {
      isAnalyzingRef.current = false;
      setIsAnalyzing(false);
    }
  }, [activeGuide, coachUseCase, onCaptureFrameRequest, onHapticCue, openGeminiKeyPrompt, voiceEnabled]);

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

  const captureSingleShotAttempt = async (): Promise<boolean> => {
    if (!onCapturePhotoRequest) {
      return false;
    }

    try {
      triggerShutterFlash();
      onHapticCue?.('light');
      const capturedUri = await onCapturePhotoRequest();
      const recordedShot = LastShotReviewPolicy.createShot(
        capturedUri,
        Date.now(),
        activeGuide,
        overlayMirrored,
      );
      if (recordedShot) {
        setLastCapturedShot(recordedShot);
      }
      onHapticCue?.('success');
      return true;
    } catch (error) {
      showTransientStatus(
        error instanceof Error ? error.message : 'No se pudo guardar la foto.',
      );
      return false;
    }
  };

  const handlePhotoCapturePress = async (): Promise<void> => {
    if (isCapturingPhoto || isCurating || countdownDisplay !== null) {
      return;
    }

    setControlsVisible((prev) =>
      StudioChromeVisibilityPolicy.ensureVisibleOnAction(prev, { isCapturing: true }),
    );

    if (!onCapturePhotoRequest) {
      showTransientStatus('Cámara lista (sin controlador de guardado).');
      return;
    }

    if (intervalConfig.leadInSeconds === 0 && intervalConfig.shotCount === 1) {
      setIsCapturingPhoto(true);
      try {
        const saved = await captureSingleShotAttempt();
        if (saved) {
          showTransientStatus('Foto guardada en galería.');
        }
      } finally {
        setIsCapturingPhoto(false);
      }
      return;
    }

    cancelCountdown();
    sequenceCancelledRef.current = false;
    let capturedCount = 0;

    try {
      for (let shot = 1; shot <= intervalConfig.shotCount; shot += 1) {
        if (sequenceCancelledRef.current) {
          break;
        }

        const waitSeconds = IntervalometerPolicy.getWaitSecondsForShot(intervalConfig, shot);
        const phase: IntervalCountdownPhase = shot === 1 ? 'LEAD_IN' : 'BETWEEN_SHOTS';
        if (waitSeconds > 0) {
          const proceeded = await waitCountdownSeconds(
            waitSeconds,
            shot,
            intervalConfig.shotCount,
            phase,
          );
          if (!proceeded || sequenceCancelledRef.current) {
            break;
          }
        }

        setCountdownDisplay({
          remainingSeconds: 0,
          shotNumber: shot,
          totalShots: intervalConfig.shotCount,
          phase: 'CAPTURING',
        });
        setIsCapturingPhoto(true);
        const saved = await captureSingleShotAttempt();
        setIsCapturingPhoto(false);

        if (!saved || sequenceCancelledRef.current) {
          break;
        }
        capturedCount += 1;
      }

      if (!sequenceCancelledRef.current && capturedCount > 0) {
        const message =
          intervalConfig.shotCount === 1
            ? 'Foto guardada en galería.'
            : capturedCount === 1
              ? '1 foto guardada.'
              : `${capturedCount} fotos guardadas.`;
        showTransientStatus(message);
      }
    } finally {
      setCountdownDisplay(null);
      setIsCapturingPhoto(false);
    }
  };

  const handleCurateBurst = async (): Promise<void> => {
    setControlsVisible((prev) =>
      StudioChromeVisibilityPolicy.ensureVisibleOnAction(prev, { isCapturing: true }),
    );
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
      if (isMissingGeminiKeyError(error)) {
        openGeminiKeyPrompt(
          'Configura tu clave de Google Gemini para evaluar ráfagas Best Shots.',
        );
      } else {
        setCurationError(error instanceof Error ? error.message : 'No se pudo curar la ráfaga.');
        setCurationModalVisible(true);
      }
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

  const handleStepPose = useCallback(
    (direction: 'PREV' | 'NEXT') => {
      setActiveGuide((prev) => {
        const next = PoseNavigationPolicy.stepInCategory(prev, direction);
        if (next) {
          setShowPoseOverlay(true);
          onHapticCue?.('light');
        }
        return next;
      });
    },
    [onHapticCue],
  );

  const handleToggleFavoritePose = useCallback(
    (poseId: PoseGuideId) => {
      setFavoritePoseIds((prev) => FavoritePosesPolicy.toggleFavoritePoseId(prev, poseId));
      onHapticCue?.('light');
    },
    [onHapticCue],
  );

  const handleDiscardLastCapturedShot = useCallback(
    async (uri: string): Promise<void> => {
      setIsDiscardingLastShot(true);
      try {
        if (onDiscardShotRequest) {
          await onDiscardShotRequest(uri);
        }
        setLastCapturedShot((prev) => LastShotReviewPolicy.clearIfMatchesUri(prev, uri));
        setLastShotReviewVisible(false);
        onHapticCue?.('light');
        showTransientStatus('Toma descartada.');
      } catch (error) {
        showTransientStatus(
          error instanceof Error ? error.message : 'No se pudo descartar la toma.',
        );
      } finally {
        setIsDiscardingLastShot(false);
      }
    },
    [onDiscardShotRequest, onHapticCue, showTransientStatus],
  );

  const handleCycleFlashMode = useCallback(() => {
    setFlashMode((prev) => {
      const next = CameraFlashPolicy.nextMode(prev);
      onFlashModeChange?.(next);
      return next;
    });
    onHapticCue?.('light');
  }, [onFlashModeChange, onHapticCue]);

  const handleSelectZoom = useCallback(
    (preset: CameraZoomPreset) => {
      setZoomPreset(preset);
      onZoomChange?.(preset.zoomValue);
      onHapticCue?.('light');
    },
    [onHapticCue, onZoomChange],
  );

  const handleApplyRecommendedZoom = useCallback(
    (plan: CameraShotPlan) => {
      const currentMultiplier = ShotPlanPolicy.getZoomMultiplierForPreset(zoomPreset);
      if (ShotPlanPolicy.isZoomMatchingRecommendation(currentMultiplier, plan.recommendedZoom)) {
        return;
      }
      handleSelectZoom(ShotPlanPolicy.getPresetForRecommendedZoom(plan.recommendedZoom));
    },
    [handleSelectZoom, zoomPreset],
  );

  const handleShutterPressIn = useCallback(() => {
    if (reduceMotionEnabled) {
      return;
    }
    Animated.timing(shutterScale, {
      toValue: 0.88,
      duration: 110,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [reduceMotionEnabled, shutterScale]);

  const handleShutterPressOut = useCallback(() => {
    if (reduceMotionEnabled) {
      shutterScale.setValue(1);
      return;
    }
    Animated.timing(shutterScale, {
      toValue: 1,
      duration: 160,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [reduceMotionEnabled, shutterScale]);

  return (
    <SafeAreaView style={styles.screen}>
      {/* Floating iOS-style grouped utility capsule */}
      <StudioTopHudBar
        visible={effectiveControlsVisible}
        opacity={chromeOpacity}
        timerConfig={intervalConfig}
        showCompositionGrid={showCompositionGrid}
        softLightEnabled={softLight.enabled}
        liveCoachActive={liveCoachActive}
        toolsOpen={toolsVisible}
        timerSettingsOpen={timerSettingsVisible}
        onOpenTimerSettings={handleOpenTimerSettings}
        onToggleGrid={() => {
          setShowCompositionGrid((prev) => !prev);
          onHapticCue?.('light');
        }}
        onToggleSoftLight={() => updateSoftLight((prev) => softLightUseCase.toggle(prev))}
        onToggleLiveCoach={handleToggleLiveCoach}
        onOpenTools={handleOpenTools}
      />

      {/* Primary Viewfinder Canvas */}
      <View style={styles.viewfinder}>
        {renderViewfinder ? renderViewfinder() : null}

        <CompositionGridOverlay visible={showCompositionGrid && effectiveControlsVisible} />

        <PoseOverlayCanvas
          guide={activeGuide}
          showOverlay={showPoseOverlay}
          overlayOpacity={overlayOpacity}
          overlayMirrored={overlayMirrored}
          controlsVisible={effectiveControlsVisible}
          onToggleCleanPreview={handleToggleCleanPreview}
          coachingFeedback={feedback}
          isAnalyzing={isAnalyzing}
          coachError={coachError}
          liveCoachActive={liveCoachActive}
          onStepPose={activeGuide ? handleStepPose : undefined}
          currentZoom={ShotPlanPolicy.getZoomMultiplierForPreset(zoomPreset)}
          onApplyRecommendedZoom={handleApplyRecommendedZoom}
          onHapticCue={onHapticCue}
          topRightReservation={Boolean(onToggleCameraFacing)}
        />

        <HorizonLevelIndicator
          state={horizonState}
          visible={effectiveControlsVisible}
        />

        <Animated.View
          pointerEvents={effectiveControlsVisible ? 'box-none' : 'none'}
          style={[StyleSheet.absoluteFillObject, { opacity: chromeOpacity }]}
        >
          {onToggleCameraFacing ? (
            <Pressable
              onPress={() => {
                onToggleCameraFacing();
                onHapticCue?.('light');
              }}
              accessibilityRole="button"
              accessibilityLabel={
                cameraFacing === 'front' ? 'Cambiar a cámara trasera' : 'Cambiar a cámara frontal'
              }
              style={({ pressed }) => [styles.flipCameraPill, pressed && styles.pressed]}
            >
              <CameraSwitchIcon size={18} color={colors.textPrimary} />
            </Pressable>
          ) : null}

          {CameraFlashPolicy.isSupportedForFacing(cameraFacing) ? (
            <Pressable
              onPress={handleCycleFlashMode}
              accessibilityRole="button"
              accessibilityLabel={CameraFlashPolicy.getAccessibilityLabel(flashMode, cameraFacing)}
              style={({ pressed }) => [
                styles.flashPill,
                !onToggleCameraFacing && styles.flashPillTopAligned,
                flashMode !== 'off' && styles.flashPillActive,
                pressed && styles.pressed,
              ]}
            >
              <FlashIcon
                mode={flashMode}
                size={16}
                color={flashMode === 'off' ? colors.textPrimary : colors.accent}
              />
              {flashMode === 'auto' ? <Text style={styles.flashAutoTag}>A</Text> : null}
            </Pressable>
          ) : null}

          {LastShotReviewPolicy.shouldShowThumbnail(lastCapturedShot, effectiveControlsVisible) &&
          lastCapturedShot ? (
            <Pressable
              onPress={() => {
                setLastShotReviewVisible(true);
                onHapticCue?.('light');
              }}
              accessibilityRole="button"
              accessibilityLabel="Ver última foto capturada"
              style={({ pressed }) => [styles.lastShotThumbPill, pressed && styles.pressed]}
            >
              <Image
                source={{ uri: lastCapturedShot.uri }}
                style={styles.lastShotThumbImage}
                resizeMode="cover"
              />
            </Pressable>
          ) : null}

          {/* iOS-style Minimalist Zoom Selector Pill above shutter */}
          <View style={styles.zoomPillContainer} pointerEvents="box-none">
            <View style={styles.zoomPill}>
              {CAMERA_ZOOM_PRESETS.map((preset) => {
                const selected = zoomPreset.id === preset.id;
                return (
                  <Pressable
                    key={preset.id}
                    onPress={() => handleSelectZoom(preset)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    accessibilityLabel={`Zoom ${preset.label}`}
                    style={({ pressed }) => [
                      styles.zoomOption,
                      selected && styles.zoomOptionActive,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={[styles.zoomText, selected && styles.zoomTextActive]}>
                      {preset.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Animated.View>

        <SoftLightOverlay config={softLight} />

        {countdownDisplay !== null ? (
          <Pressable
            onPress={cancelCountdown}
            accessibilityRole="button"
            accessibilityLabel="Cancelar temporizador"
            accessibilityLiveRegion="assertive"
            style={[
              styles.countdownOverlay,
              countdownDisplay.phase === 'CAPTURING' && styles.countdownOverlayCapturing,
            ]}
          >
            {countdownDisplay.totalShots > 1 ? (
              <View style={styles.countdownShotBadge}>
                <Text style={styles.countdownShotBadgeText}>
                  Foto {countdownDisplay.shotNumber}/{countdownDisplay.totalShots}
                </Text>
              </View>
            ) : null}

            {countdownDisplay.phase === 'CAPTURING' ? (
              <Text style={styles.countdownCapturingText}>Capturando…</Text>
            ) : (
              <Text style={styles.countdownNumber}>{countdownDisplay.remainingSeconds}</Text>
            )}

            <Text style={styles.countdownHint}>
              {IntervalometerPolicy.formatCountdownSubtitle(
                countdownDisplay.shotNumber,
                countdownDisplay.totalShots,
                countdownDisplay.phase,
              )}
            </Text>
          </Pressable>
        ) : null}

        {shutterFlashVisible ? <View pointerEvents="none" style={styles.shutterFlash} /> : null}

        {statusToast ? (
          <View style={styles.statusToast}>
            <Text style={styles.statusToastText}>{statusToast}</Text>
          </View>
        ) : null}
      </View>

      <Animated.View
        pointerEvents={effectiveControlsVisible ? 'auto' : 'none'}
        style={{ opacity: chromeOpacity }}
      >
        {/* Soft Light Controls Strip (visible only when active) */}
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
                  styles.floatingChip,
                  styles.softLightPresetBtn,
                  selected && styles.floatingChipActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.chipText, selected && styles.chipTextActive]}>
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

      {/* Compact Translucent Overlay Pill Bar: Continuous Opacity Dial, Mirror, Visibility */}
      <View style={styles.overlayControlsRow}>
        <OpacityDialControl
          value={overlayOpacity}
          onChange={(nextOpacity) => {
            setOverlayOpacity(nextOpacity);
            setShowPoseOverlay(true);
          }}
          onHapticCue={onHapticCue}
        />

        <View style={styles.overlayTogglesGroup}>
          <Pressable
            onPress={() => {
              setOverlayMirrored((prev) => OverlayDisplayPolicy.toggleMirror(prev));
              onHapticCue?.('light');
            }}
            accessibilityRole="switch"
            accessibilityState={{ checked: overlayMirrored }}
            accessibilityLabel="Espejar pose horizontalmente"
            style={({ pressed }) => [
              styles.floatingChip,
              styles.iconTextChip,
              overlayMirrored && styles.floatingChipActive,
              pressed && styles.pressed,
            ]}
          >
            <FlipIcon
              size={15}
              color={overlayMirrored ? colors.accent : colors.textPrimary}
            />
            <Text style={[styles.chipText, overlayMirrored && styles.chipTextActive]}>
              Espejar
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setShowPoseOverlay((prev) => !prev);
              onHapticCue?.('light');
            }}
            accessibilityRole="switch"
            accessibilityState={{ checked: showPoseOverlay }}
            accessibilityLabel={showPoseOverlay ? 'Ocultar pose' : 'Mostrar pose'}
            style={({ pressed }) => [
              styles.floatingChip,
              styles.iconTextChip,
              !showPoseOverlay && styles.dimChip,
              pressed && styles.pressed,
            ]}
          >
            <EyeIcon
              visible={showPoseOverlay}
              size={15}
              color={showPoseOverlay ? colors.textPrimary : colors.textSecondary}
            />
            <Text style={[styles.chipText, !showPoseOverlay && styles.dimText]}>
              {showPoseOverlay ? 'Ocultar' : 'Mostrar'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* iPhone-inspired Camera Shutter Deck */}
      <View style={styles.bottomDeck}>
        <View style={styles.shutterDeck}>
          <View style={styles.sideSlotLeft}>
            <Pressable
              onPress={handleOpenPosePicker}
              accessibilityRole="button"
              style={({ pressed }) => [styles.posePickerPill, pressed && styles.pressed]}
            >
              <View style={styles.posePickerMetaRow}>
                <Text style={styles.posePickerMeta}>Catálogo</Text>
                {favoritePoseIds.length > 0 ? (
                  <View style={styles.poseFavBadge}>
                    <HeartIcon filled size={10} color={colors.accent} />
                    <Text style={styles.posePickerMeta}>{favoritePoseIds.length}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.posePickerTitle} numberOfLines={1}>
                {activeGuide ? activeGuide.title : 'Cámara limpia'}
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => void handlePhotoCapturePress()}
            onPressIn={handleShutterPressIn}
            onPressOut={handleShutterPressOut}
            disabled={isCapturingPhoto || isCurating || countdownDisplay !== null}
            accessibilityRole="button"
            accessibilityLabel="Tomar foto"
            style={[
              styles.shutterRing,
              (isCapturingPhoto || isCurating || countdownDisplay !== null) &&
                styles.shutterButtonBusy,
            ]}
          >
            <Animated.View
              style={[
                styles.shutterInner,
                { transform: [{ scale: shutterScale }] },
              ]}
            />
          </Pressable>

          <View style={styles.sideSlotRight}>
            <Pressable
              onPress={() => {
                if (onSaveGeminiKey && !geminiKeyStatus.configured) {
                  openGeminiKeyPrompt(
                    'Configura tu clave gratuita de Google Gemini para evaluar ráfagas Best Shots.',
                  );
                  return;
                }
                void runBurstWithLeadIn(handleCurateBurst);
              }}
              disabled={isCurating}
              accessibilityRole="button"
              accessibilityLabel={`Capturar ráfaga Best Shots de ${burstCount} fotos`}
              style={({ pressed }) => [styles.secondaryActionPill, pressed && styles.pressed]}
            >
              <Text style={styles.secondaryActionText}>
                {isCurating ? 'Curando…' : `Ráfaga ${burstCount}×`}
              </Text>
            </Pressable>

            <Pressable
              onPress={nextBurstCount}
              accessibilityRole="button"
              accessibilityLabel="Cambiar cantidad de fotos por ráfaga"
              style={({ pressed }) => [styles.countPill, pressed && styles.pressed]}
            >
              <Text style={styles.countPillText}>{burstCount}</Text>
            </Pressable>

            {burstSummary ? (
              <Pressable
                onPress={() => setCurationModalVisible(true)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.resultsChip, pressed && styles.pressed]}
              >
                <Text style={styles.resultsChipText}>Best</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>
      </Animated.View>

      {/* Modals */}
      <PosePickerModal
        visible={posePickerVisible}
        activeGuide={activeGuide}
        favoritePoseIds={favoritePoseIds}
        onToggleFavoritePose={handleToggleFavoritePose}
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

      <TimerSettingsModal
        visible={timerSettingsVisible}
        config={intervalConfig}
        onChangeConfig={handleIntervalConfigChange}
        onReset={() => {
          setTimerSeconds(0);
          setIntervalShotCount(1);
          setIntervalSeconds(3);
          onHapticCue?.('light');
        }}
        onClose={() => setTimerSettingsVisible(false)}
      />

      <StudioToolsModal
        visible={toolsVisible}
        liveCoachActive={liveCoachActive}
        voiceEnabled={voiceEnabled}
        canConfigureGeminiKey={Boolean(onSaveGeminiKey)}
        geminiKeyStatus={geminiKeyStatus}
        sessionCount={sessionHistory.length}
        onToggleLiveCoach={handleToggleLiveCoach}
        onToggleVoice={() => {
          setVoiceEnabled((prev) => !prev);
          onHapticCue?.('light');
        }}
        onOpenGeminiKey={() => openGeminiKeyPrompt(null)}
        onOpenHistory={() => setHistoryVisible(true)}
        onOpenOnboarding={() => setOnboardingVisible(true)}
        onClose={() => setToolsVisible(false)}
      />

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

      <LastShotReviewModal
        visible={lastShotReviewVisible}
        shot={lastCapturedShot}
        isDeleting={isDiscardingLastShot}
        onHapticCue={onHapticCue}
        onDiscardShot={handleDiscardLastCapturedShot}
        onClose={() => setLastShotReviewVisible(false)}
      />

      {onSaveGeminiKey && onClearGeminiKey ? (
        <GeminiKeyModal
          visible={geminiKeyModalVisible}
          status={geminiKeyStatus}
          promptReason={geminiKeyPromptReason}
          onSaveKey={async (rawKey) => {
            await onSaveGeminiKey(rawKey);
            showTransientStatus('Clave de Gemini guardada.');
          }}
          onClearKey={async () => {
            await onClearGeminiKey();
            showTransientStatus('Clave de Gemini eliminada.');
          }}
          onHapticCue={onHapticCue}
          onClose={() => {
            setGeminiKeyModalVisible(false);
            setGeminiKeyPromptReason(null);
          }}
        />
      ) : null}
    </SafeAreaView>
  );
}

const ANDROID_TOP_INSET =
  Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + spacing.xs : spacing.xs;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: ANDROID_TOP_INSET,
  },
  floatingChip: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    backgroundColor: colors.floatingPillBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconTextChip: {
    flexDirection: 'row',
    gap: 6,
  },
  floatingChipActive: {
    borderColor: colors.floatingPillActiveBorder,
    backgroundColor: colors.floatingPillActiveBg,
  },
  dimChip: {
    opacity: 0.72,
  },
  chipText: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  chipTextActive: {
    color: colors.accent,
    fontWeight: '600',
  },
  dimText: {
    color: colors.textSecondary,
  },
  viewfinder: {
    flex: 1,
    marginHorizontal: spacing.xs,
    marginTop: spacing.xs,
    borderRadius: radii.lg,
    backgroundColor: '#050608',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.floatingPillBorder,
    overflow: 'hidden',
  },
  flipCameraPill: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: MIN_TOUCH_TARGET_DP,
    height: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.pill,
    backgroundColor: colors.floatingPillBg,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flashPill: {
    position: 'absolute',
    top: spacing.sm + MIN_TOUCH_TARGET_DP + spacing.xs,
    right: spacing.sm,
    minWidth: MIN_TOUCH_TARGET_DP,
    height: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.floatingPillBg,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  flashPillTopAligned: {
    top: spacing.sm,
  },
  flashPillActive: {
    borderColor: colors.floatingPillActiveBorder,
    backgroundColor: colors.floatingPillActiveBg,
  },
  flashAutoTag: {
    ...typography.caption,
    fontSize: 10,
    fontWeight: '700',
    color: colors.accent,
  },
  lastShotThumbPill: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.sm,
    width: MIN_TOUCH_TARGET_DP,
    height: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.36)',
    backgroundColor: colors.floatingPillBg,
    overflow: 'hidden',
  },
  lastShotThumbImage: {
    width: '100%',
    height: '100%',
  },
  zoomPillContainer: {
    position: 'absolute',
    bottom: spacing.sm,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  zoomPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.floatingPillBg,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    borderRadius: radii.pill,
    padding: 3,
    gap: 2,
  },
  zoomOption: {
    minWidth: MIN_TOUCH_TARGET_DP,
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomOptionActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  zoomText: {
    ...typography.monoMetric,
    fontSize: 12,
    color: colors.textPrimary,
  },
  zoomTextActive: {
    color: colors.accent,
  },
  shutterFlash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
  },
  statusToast: {
    position: 'absolute',
    top: 64,
    alignSelf: 'center',
    backgroundColor: colors.floatingPillStrongBg,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.floatingPillActiveBorder,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  statusToastText: {
    ...typography.caption,
    color: colors.accent,
  },
  countdownOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(8, 9, 12, 0.56)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  countdownOverlayCapturing: {
    backgroundColor: 'rgba(8, 9, 12, 0.28)',
  },
  countdownNumber: {
    fontSize: 64,
    lineHeight: 72,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    color: colors.accent,
  },
  countdownShotBadge: {
    backgroundColor: colors.floatingPillStrongBg,
    borderWidth: 1,
    borderColor: colors.floatingPillActiveBorder,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  countdownShotBadgeText: {
    ...typography.monoMetric,
    color: colors.accent,
  },
  countdownCapturingText: {
    ...typography.title,
    fontSize: 24,
    color: colors.textPrimary,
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
  softLightPresetBtn: {
    flex: 1,
    paddingHorizontal: spacing.xs,
  },
  stepBtn: {
    minWidth: MIN_TOUCH_TARGET_DP,
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    backgroundColor: colors.floatingPillBg,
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
  overlayTogglesGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  bottomDeck: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
  },
  shutterDeck: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  sideSlotLeft: {
    flex: 1,
  },
  posePickerPill: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    backgroundColor: colors.floatingPillBg,
    justifyContent: 'center',
  },
  posePickerMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  poseFavBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  posePickerMeta: {
    ...typography.caption,
    fontSize: 10,
    color: colors.accent,
  },
  posePickerTitle: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  shutterRing: {
    width: 74,
    height: 74,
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
  sideSlotRight: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: spacing.xs,
  },
  secondaryActionPill: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    backgroundColor: colors.floatingPillBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryActionText: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  countPill: {
    minWidth: MIN_TOUCH_TARGET_DP,
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    backgroundColor: colors.floatingPillBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countPillText: {
    ...typography.monoMetric,
    color: colors.textPrimary,
  },
  resultsChip: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.success,
    backgroundColor: colors.floatingPillBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultsChipText: {
    ...typography.caption,
    color: colors.success,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(8, 9, 12, 0.86)',
    padding: spacing.md,
    justifyContent: 'flex-end',
  },
  resultsSheet: {
    maxHeight: '85%',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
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
    opacity: 0.78,
  },
});
