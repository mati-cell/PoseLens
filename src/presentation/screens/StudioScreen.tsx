import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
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
  type PoseCategory,
  type PoseGuide,
  PoseGuideCatalog,
  type ShotCandidate,
  type SoftLightConfig,
  type SoftLightPreset,
  type StudioPreferences,
} from '@domain/index';
import { BurstCurationSheet } from '@presentation/components/BurstCurationSheet';
import { CoachingBanner } from '@presentation/components/CoachingBanner';
import { PoseOverlayCanvas } from '@presentation/components/PoseOverlayCanvas';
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

const DEFAULT_COACH_POLL_INTERVAL_MS = 1800;
const INTENSITY_STEP = 0.15;
const BURST_COUNT_OPTIONS = [2, 4, 6, 8] as const;

export interface StudioScreenProps {
  readonly coachUseCase: CoachPoseSessionUseCase;
  readonly curateBurstUseCase: CurateBurstUseCase;
  readonly renderViewfinder?: () => React.ReactNode;
  readonly onSoftLightChange?: (config: SoftLightConfig) => void;
  readonly onHapticCue?: (kind: 'light' | 'success') => void;
  readonly initialPreferences?: StudioPreferences;
  readonly onPreferencesChange?: (preferences: StudioPreferences) => void;
  readonly sessionHistory?: readonly CurationSessionRecord[];
  readonly onRecordSession?: (results: readonly CuratedShotResult[]) => Promise<void>;
  readonly onClearSessionHistory?: () => Promise<void>;
  readonly coachPollIntervalMs?: number;
  readonly onCaptureFrameRequest?: () => Promise<{ base64: string; mimeType: 'image/jpeg' | 'image/png' }>;
  readonly onCaptureBurstRequest?: (shotCount: number) => Promise<readonly ShotCandidate[]>;
  readonly onSaveShotRequest?: (uri: string) => Promise<void>;
  readonly onDiscardShotRequest?: (uri: string) => Promise<void>;
  readonly onDiscardBatchRequest?: (uris: readonly string[]) => Promise<number>;
}

const POSE_CATEGORY_FILTERS: readonly {
  readonly id: 'ALL' | PoseCategory;
  readonly label: string;
}[] = [
  { id: 'ALL', label: 'Todas' },
  { id: 'PORTRAIT', label: 'Retrato' },
  { id: 'SELFIE', label: 'Selfie' },
  { id: 'MIRROR', label: 'Espejo' },
  { id: 'SEATED', label: 'Sentado' },
  { id: 'SOLO', label: 'Solo' },
  { id: 'COUPLE', label: 'Dúo' },
];

const SOFT_LIGHT_PRESETS: readonly { readonly id: SoftLightPreset; readonly label: string }[] = [
  { id: 'WARM', label: 'Cálida' },
  { id: 'GOLDEN_HOUR', label: 'Dorada' },
  { id: 'NEUTRAL', label: 'Neutra' },
  { id: 'COOL', label: 'Fría' },
];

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
  onCaptureFrameRequest,
  onCaptureBurstRequest,
  onSaveShotRequest,
  onDiscardShotRequest,
  onDiscardBatchRequest,
}: StudioScreenProps): React.JSX.Element {
  const softLightUseCase = useMemo(() => new AdjustSoftLightUseCase(), []);
  const guides = useMemo(() => PoseGuideCatalog.getAll(), []);

  const [selectedCategory, setSelectedCategory] = useState<'ALL' | PoseCategory>('ALL');
  const visibleGuides = useMemo(
    () =>
      selectedCategory === 'ALL' ? guides : PoseGuideCatalog.getByCategory(selectedCategory),
    [guides, selectedCategory],
  );
  const [activeGuide, setActiveGuide] = useState<PoseGuide | null>(guides[0] ?? null);
  const [softLight, setSoftLight] = useState<SoftLightConfig>(DEFAULT_SOFT_LIGHT_CONFIG);
  const [voiceEnabled, setVoiceEnabled] = useState(initialPreferences.voiceEnabled);
  const [showGrid, setShowGrid] = useState(initialPreferences.showGrid);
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
  const [countdownRemaining, setCountdownRemaining] = useState<number | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [feedback, setFeedback] = useState<CoachingFeedback | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);
  const isAnalyzingRef = useRef(false);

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

  const [burstSummary, setBurstSummary] = useState<CurateBurstSummary | null>(null);
  const [burstShotsById, setBurstShotsById] = useState<Readonly<Record<string, ShotCandidate>>>({});
  const [savedShotIds, setSavedShotIds] = useState<Set<string>>(() => new Set());
  const [isCurating, setIsCurating] = useState(false);
  const [curationError, setCurationError] = useState<string | null>(null);

  useEffect(() => {
    onPreferencesChange?.({
      voiceEnabled,
      showGrid,
      timerSeconds,
      burstCount,
      hasCompletedOnboarding,
    });
  }, [burstCount, hasCompletedOnboarding, onPreferencesChange, showGrid, timerSeconds, voiceEnabled]);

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
      setCoachError('Conecta la cámara para analizar el encuadre en vivo.');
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

      const result = await coachUseCase.execute(input);
      setFeedback(result);
      if (result.urgency === 'CAPTURE_NOW') {
        onHapticCue?.('success');
      }
    } catch (error) {
      setCoachError(error instanceof Error ? error.message : 'No se pudo analizar la toma.');
    } finally {
      isAnalyzingRef.current = false;
      setIsAnalyzing(false);
    }
  }, [activeGuide, coachUseCase, onCaptureFrameRequest, voiceEnabled]);

  useEffect(() => {
    if (!liveCoachActive) {
      return;
    }

    void handleAnalyzeFrame();
    const timer = setInterval(() => {
      void handleAnalyzeFrame();
    }, coachPollIntervalMs);

    return () => clearInterval(timer);
  }, [coachPollIntervalMs, handleAnalyzeFrame, liveCoachActive]);

  const handleCurateBurst = async (): Promise<void> => {
    if (!onCaptureBurstRequest) {
      setCurationError('Captura una ráfaga de 2 a 10 fotos para iniciar la curaduría.');
      return;
    }

    setIsCurating(true);
    setCurationError(null);
    try {
      const shots = await onCaptureBurstRequest(burstCount);
      const map: Record<string, ShotCandidate> = {};
      for (const shot of shots) {
        map[shot.id] = shot;
      }
      const summary = await curateBurstUseCase.execute(shots);
      setBurstShotsById(map);
      setBurstSummary(summary);
      onHapticCue?.('light');
      if (onRecordSession) {
        void onRecordSession(summary.results);
      }
    } catch (error) {
      setCurationError(error instanceof Error ? error.message : 'No se pudo curar la ráfaga.');
    } finally {
      setIsCurating(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>PoseLens</Text>
          <View style={styles.headerControls}>
            <Pressable
              onPress={() => setHistoryVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="Historial de sesiones"
              style={({ pressed }) => [styles.controlChip, pressed && styles.pressed]}
            >
              <Text style={styles.controlChipText}>Historial</Text>
            </Pressable>

            <Pressable
              onPress={() => setOnboardingVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="Guía rápida de PoseLens"
              style={({ pressed }) => [styles.controlChip, pressed && styles.pressed]}
            >
              <Text style={styles.controlChipText}>Guía</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setTimerSeconds((prev) => CaptureTimerPolicy.nextOption(prev));
                onHapticCue?.('light');
              }}
              accessibilityRole="button"
              accessibilityLabel={`Temporizador de disparo: ${timerSeconds} segundos`}
              style={({ pressed }) => [
                styles.controlChip,
                timerSeconds > 0 && styles.controlChipActive,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[styles.controlChipText, timerSeconds > 0 && styles.controlChipTextActive]}
              >
                {timerSeconds > 0 ? `${timerSeconds}s` : 'Timer'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setShowGrid((prev) => !prev)}
              accessibilityRole="switch"
              accessibilityState={{ checked: showGrid }}
              accessibilityLabel="Cuadrícula de tercios"
              style={({ pressed }) => [
                styles.controlChip,
                showGrid && styles.controlChipActive,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.controlChipText, showGrid && styles.controlChipTextActive]}>
                {showGrid ? 'Rejilla: Sí' : 'Rejilla'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setLiveCoachActive((prev) => !prev)}
              accessibilityRole="switch"
              accessibilityState={{ checked: liveCoachActive }}
              accessibilityLabel="Coach automático en vivo"
              style={({ pressed }) => [
                styles.controlChip,
                liveCoachActive && styles.controlChipActive,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[styles.controlChipText, liveCoachActive && styles.controlChipTextActive]}
              >
                {liveCoachActive ? 'En vivo: Sí' : 'En vivo'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => updateSoftLight((prev) => softLightUseCase.toggle(prev))}
              accessibilityRole="switch"
              accessibilityState={{ checked: softLight.enabled }}
              accessibilityLabel="Luz suave en pantalla"
              style={({ pressed }) => [
                styles.controlChip,
                softLight.enabled && styles.controlChipActive,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[styles.controlChipText, softLight.enabled && styles.controlChipTextActive]}
              >
                {softLight.enabled ? 'Luz suave: Activa' : 'Luz suave'}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.viewfinder}>
          {renderViewfinder ? renderViewfinder() : null}
          <PoseOverlayCanvas guide={activeGuide} showGrid={showGrid} />
          <SoftLightOverlay config={softLight} />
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

        {softLight.enabled ? (
          <View style={styles.softLightPanel}>
            <View style={styles.presetRow}>
              {SOFT_LIGHT_PRESETS.map((preset) => {
                const selected = softLight.preset === preset.id;
                return (
                  <Pressable
                    key={preset.id}
                    onPress={() =>
                      updateSoftLight((prev) => softLightUseCase.applyPreset(prev, preset.id))
                    }
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    style={({ pressed }) => [
                      styles.presetButton,
                      selected && styles.presetButtonActive,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={[styles.presetText, selected && styles.presetTextActive]}>
                      {preset.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.intensityRow}>
              <Text style={styles.intensityLabel}>Intensidad de luz</Text>
              <View style={styles.intensityControls}>
                <Pressable
                  onPress={() =>
                    updateSoftLight((prev) =>
                      softLightUseCase.setIntensity(prev, prev.intensity - INTENSITY_STEP),
                    )
                  }
                  accessibilityRole="button"
                  accessibilityLabel="Disminuir intensidad"
                  style={({ pressed }) => [styles.stepButton, pressed && styles.pressed]}
                >
                  <Text style={styles.stepButtonText}>−</Text>
                </Pressable>
                <Text style={styles.intensityValue}>{Math.round(softLight.intensity * 100)}%</Text>
                <Pressable
                  onPress={() =>
                    updateSoftLight((prev) =>
                      softLightUseCase.setIntensity(prev, prev.intensity + INTENSITY_STEP),
                    )
                  }
                  accessibilityRole="button"
                  accessibilityLabel="Aumentar intensidad"
                  style={({ pressed }) => [styles.stepButton, pressed && styles.pressed]}
                >
                  <Text style={styles.stepButtonText}>+</Text>
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}
        >
          {POSE_CATEGORY_FILTERS.map((cat) => {
            const selected = selectedCategory === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => {
                  setSelectedCategory(cat.id);
                  const nextGuides =
                    cat.id === 'ALL' ? guides : PoseGuideCatalog.getByCategory(cat.id);
                  if (activeGuide && !nextGuides.some((g) => g.id === activeGuide.id)) {
                    setActiveGuide(nextGuides[0] ?? null);
                  }
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                style={({ pressed }) => [
                  styles.categoryTab,
                  selected && styles.categoryTabActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.categoryTabText, selected && styles.categoryTabTextActive]}>
                  {cat.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.guideRow}>
          {visibleGuides.map((guide) => {
            const selected = activeGuide?.id === guide.id;
            return (
              <Pressable
                key={guide.id}
                onPress={() => setActiveGuide(selected ? null : guide)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                style={({ pressed }) => [
                  styles.guideButton,
                  selected && styles.guideButtonActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.guideText, selected && styles.guideTextActive]}>
                  {guide.title}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <CoachingBanner
          feedback={feedback}
          isAnalyzing={isAnalyzing}
          errorMessage={coachError}
          voiceEnabled={voiceEnabled}
          onToggleVoice={() => setVoiceEnabled((prev) => !prev)}
        />

        <View style={styles.burstConfigRow}>
          <Text style={styles.intensityLabel}>Tomas por ráfaga</Text>
          <View style={styles.burstCountGroup}>
            {BURST_COUNT_OPTIONS.map((count) => {
              const selected = burstCount === count;
              return (
                <Pressable
                  key={count}
                  onPress={() => setBurstCount(count)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`${count} tomas por ráfaga`}
                  style={({ pressed }) => [
                    styles.burstCountChip,
                    selected && styles.burstCountChipActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.burstCountText,
                      selected && styles.burstCountTextActive,
                    ]}
                  >
                    {count}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.actionRow}>
          <Pressable
            onPress={() => void handleAnalyzeFrame()}
            accessibilityRole="button"
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.primaryButtonText}>Analizar pose</Text>
          </Pressable>

          <Pressable
            onPress={() => runWithCountdown(handleCurateBurst)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.secondaryButtonText}>Curar ráfaga</Text>
          </Pressable>
        </View>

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

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  headerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  viewfinder: {
    height: 300,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    overflow: 'hidden',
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
  controlChip: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  controlChipActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  controlChipText: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  controlChipTextActive: {
    color: colors.textOnAccent,
  },
  softLightPanel: {
    gap: spacing.sm,
  },
  presetRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  presetButton: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetButtonActive: {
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
  intensityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  intensityLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  intensityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stepButton: {
    minWidth: MIN_TOUCH_TARGET_DP,
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepButtonText: {
    ...typography.section,
    color: colors.textPrimary,
  },
  intensityValue: {
    ...typography.monoMetric,
    color: colors.textPrimary,
    minWidth: 44,
    textAlign: 'center',
  },
  categoryRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  categoryTab: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryTabActive: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceElevated,
  },
  categoryTabText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  categoryTabTextActive: {
    color: colors.accent,
  },
  guideRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  guideButton: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  guideButtonActive: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceElevated,
  },
  guideText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  guideTextActive: {
    color: colors.textPrimary,
  },
  burstConfigRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  burstCountGroup: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  burstCountChip: {
    minWidth: MIN_TOUCH_TARGET_DP,
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  burstCountChipActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  burstCountText: {
    ...typography.monoMetric,
    color: colors.textPrimary,
  },
  burstCountTextActive: {
    color: colors.textOnAccent,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  primaryButton: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    ...typography.section,
    color: colors.textOnAccent,
  },
  secondaryButton: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    ...typography.section,
    color: colors.textPrimary,
  },
  pressed: {
    opacity: 0.85,
  },
});
