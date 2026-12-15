import React, { useMemo, useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import {
  AdjustSoftLightUseCase,
  type CoachPoseSessionUseCase,
  type CurateBurstSummary,
  type CurateBurstUseCase,
} from '@application/index';
import {
  type CoachingFeedback,
  DEFAULT_SOFT_LIGHT_CONFIG,
  type PoseGuide,
  PoseGuideCatalog,
  type ShotCandidate,
  type SoftLightConfig,
  type SoftLightPreset,
} from '@domain/index';
import { BurstCurationSheet } from '@presentation/components/BurstCurationSheet';
import { CoachingBanner } from '@presentation/components/CoachingBanner';
import { PoseOverlayCanvas } from '@presentation/components/PoseOverlayCanvas';
import { SoftLightOverlay } from '@presentation/components/SoftLightOverlay';
import {
  colors,
  MIN_TOUCH_TARGET_DP,
  radii,
  spacing,
  typography,
} from '@presentation/theme/tokens';

export interface StudioScreenProps {
  readonly coachUseCase: CoachPoseSessionUseCase;
  readonly curateBurstUseCase: CurateBurstUseCase;
  readonly onCaptureFrameRequest?: () => Promise<{ base64: string; mimeType: 'image/jpeg' | 'image/png' }>;
  readonly onCaptureBurstRequest?: () => Promise<readonly ShotCandidate[]>;
}

const SOFT_LIGHT_PRESETS: readonly { readonly id: SoftLightPreset; readonly label: string }[] = [
  { id: 'WARM', label: 'Cálida' },
  { id: 'GOLDEN_HOUR', label: 'Dorada' },
  { id: 'NEUTRAL', label: 'Neutra' },
  { id: 'COOL', label: 'Fría' },
];

export function StudioScreen({
  coachUseCase,
  curateBurstUseCase,
  onCaptureFrameRequest,
  onCaptureBurstRequest,
}: StudioScreenProps): React.JSX.Element {
  const softLightUseCase = useMemo(() => new AdjustSoftLightUseCase(), []);
  const guides = useMemo(() => PoseGuideCatalog.getAll(), []);

  const [activeGuide, setActiveGuide] = useState<PoseGuide | null>(guides[0] ?? null);
  const [softLight, setSoftLight] = useState<SoftLightConfig>(DEFAULT_SOFT_LIGHT_CONFIG);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const [feedback, setFeedback] = useState<CoachingFeedback | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);

  const [burstSummary, setBurstSummary] = useState<CurateBurstSummary | null>(null);
  const [isCurating, setIsCurating] = useState(false);
  const [curationError, setCurationError] = useState<string | null>(null);

  const handleAnalyzeFrame = async (): Promise<void> => {
    if (!onCaptureFrameRequest) {
      setCoachError('Conecta la cámara para analizar el encuadre en vivo.');
      return;
    }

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
    } catch (error) {
      setCoachError(error instanceof Error ? error.message : 'No se pudo analizar la toma.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCurateBurst = async (): Promise<void> => {
    if (!onCaptureBurstRequest) {
      setCurationError('Captura una ráfaga de 2 a 10 fotos para iniciar la curaduría.');
      return;
    }

    setIsCurating(true);
    setCurationError(null);
    try {
      const shots = await onCaptureBurstRequest();
      const summary = await curateBurstUseCase.execute(shots);
      setBurstSummary(summary);
    } catch (error) {
      setCurationError(error instanceof Error ? error.message : 'No se pudo curar la ráfaga.');
    } finally {
      setIsCurating(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>PoseLens</Text>
        <Pressable
          onPress={() => setSoftLight((prev) => softLightUseCase.toggle(prev))}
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

      <View style={styles.viewfinder}>
        <PoseOverlayCanvas guide={activeGuide} />
        <SoftLightOverlay config={softLight} />
      </View>

      {softLight.enabled ? (
        <View style={styles.presetRow}>
          {SOFT_LIGHT_PRESETS.map((preset) => {
            const selected = softLight.preset === preset.id;
            return (
              <Pressable
                key={preset.id}
                onPress={() => setSoftLight((prev) => softLightUseCase.applyPreset(prev, preset.id))}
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
      ) : null}

      <View style={styles.guideRow}>
        {guides.map((guide) => {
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

      <View style={styles.actionRow}>
        <Pressable
          onPress={() => void handleAnalyzeFrame()}
          accessibilityRole="button"
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
        >
          <Text style={styles.primaryButtonText}>Analizar pose</Text>
        </Pressable>

        <Pressable
          onPress={() => void handleCurateBurst()}
          accessibilityRole="button"
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
        >
          <Text style={styles.secondaryButtonText}>Curar ráfaga</Text>
        </Pressable>
      </View>

      <BurstCurationSheet
        summary={burstSummary}
        isCurating={isCurating}
        errorMessage={curationError}
        onRetry={() => void handleCurateBurst()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  viewfinder: {
    height: 280,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    overflow: 'hidden',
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
