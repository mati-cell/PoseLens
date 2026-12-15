import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { CoachingFeedback, CoachingUrgency } from '@domain/index';
import {
  colors,
  MIN_TOUCH_TARGET_DP,
  radii,
  spacing,
  typography,
} from '@presentation/theme/tokens';

export interface CoachingBannerProps {
  readonly feedback: CoachingFeedback | null;
  readonly isAnalyzing: boolean;
  readonly errorMessage: string | null;
  readonly voiceEnabled: boolean;
  readonly onToggleVoice: () => void;
}

const URGENCY_LABELS: Record<CoachingUrgency, string> = {
  ADJUST: 'Ajustar',
  HOLD: 'Mantener',
  CAPTURE_NOW: 'Capturar ahora',
};

function resolveBadgeColor(urgency: CoachingUrgency): string {
  if (urgency === 'CAPTURE_NOW') {
    return colors.success;
  }
  if (urgency === 'HOLD') {
    return colors.textSecondary;
  }
  return colors.accent;
}

export function CoachingBanner({
  feedback,
  isAnalyzing,
  errorMessage,
  voiceEnabled,
  onToggleVoice,
}: CoachingBannerProps): React.JSX.Element {
  return (
    <View style={styles.container} accessibilityLiveRegion="polite">
      <View style={styles.content}>
        {isAnalyzing ? (
          <View style={styles.row}>
            <ActivityIndicator size="small" color={colors.accent} />
            <Text style={styles.statusText}>Analizando encuadre y postura…</Text>
          </View>
        ) : errorMessage ? (
          <Text style={styles.errorText}>{errorMessage}</Text>
        ) : feedback ? (
          <View>
            <Text style={[styles.urgencyLabel, { color: resolveBadgeColor(feedback.urgency) }]}>
              {URGENCY_LABELS[feedback.urgency]}
            </Text>
            <Text style={styles.instructionText}>{feedback.instruction}</Text>
            {feedback.cameraAdjustment?.lightingNote ? (
              <Text style={styles.lightingNoteText}>{feedback.cameraAdjustment.lightingNote}</Text>
            ) : null}
          </View>
        ) : (
          <Text style={styles.statusText}>
            Activa el coach en vivo para recibir indicaciones de postura.
          </Text>
        )}
      </View>

      <Pressable
        onPress={onToggleVoice}
        accessibilityRole="switch"
        accessibilityState={{ checked: voiceEnabled }}
        accessibilityLabel="Guía por voz"
        style={({ pressed }) => [
          styles.voiceButton,
          voiceEnabled && styles.voiceButtonActive,
          pressed && styles.pressed,
        ]}
      >
        <Text style={[styles.voiceButtonText, voiceEnabled && styles.voiceButtonTextActive]}>
          {voiceEnabled ? 'Voz: Sí' : 'Voz: No'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  content: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  urgencyLabel: {
    ...typography.caption,
    marginBottom: 2,
  },
  instructionText: {
    ...typography.body,
    color: colors.textPrimary,
  },
  lightingNoteText: {
    ...typography.caption,
    color: colors.success,
    marginTop: 2,
  },
  statusText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  errorText: {
    ...typography.body,
    color: colors.danger,
  },
  voiceButton: {
    minWidth: MIN_TOUCH_TARGET_DP,
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceButtonActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  voiceButtonText: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  voiceButtonTextActive: {
    color: colors.textOnAccent,
  },
  pressed: {
    opacity: 0.85,
  },
});
