import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  colors,
  MIN_TOUCH_TARGET_DP,
  radii,
  spacing,
  typography,
} from '@presentation/theme/tokens';

export interface StudioOnboardingModalProps {
  readonly visible: boolean;
  readonly onComplete: () => void;
}

interface OnboardingSlide {
  readonly tag: string;
  readonly title: string;
  readonly description: string;
}

const ONBOARDING_SLIDES: readonly OnboardingSlide[] = [
  {
    tag: '28 poses reales',
    title: 'Elige y calca tu pose al instante',
    description:
      'Explora 28 guías masculinas en 6 categorías (De pie, Apoyado, Sentado, Caminando, Espejo y Selfie) sobre el visor.',
  },
  {
    tag: 'Overlay ajustable',
    title: 'Opacidad y espejado en un toque',
    description:
      'Regula la opacidad del trazo blanco, espeja la silueta horizontalmente y activa Soft Light cuando falte luz.',
  },
  {
    tag: 'Funciones opcionales',
    title: 'Ráfaga Best Shots y Coach bajo demanda',
    description:
      'Dispara una foto directa o evalúa una ráfaga de 2 a 8 tomas para elegir la mejor.',
  },
];

export function StudioOnboardingModal({
  visible,
  onComplete,
}: StudioOnboardingModalProps): React.JSX.Element {
  const [stepIndex, setStepIndex] = useState(0);
  const current = ONBOARDING_SLIDES[stepIndex] ?? ONBOARDING_SLIDES[0];
  const isLastStep = stepIndex >= ONBOARDING_SLIDES.length - 1;

  const handleNext = (): void => {
    if (isLastStep) {
      setStepIndex(0);
      onComplete();
      return;
    }
    setStepIndex((prev) => prev + 1);
  };

  const handleSkip = (): void => {
    setStepIndex(0);
    onComplete();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleSkip}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.topRow}>
            <Text style={styles.stepIndicator}>
              {stepIndex + 1} / {ONBOARDING_SLIDES.length}
            </Text>
            <Pressable
              onPress={handleSkip}
              accessibilityRole="button"
              accessibilityLabel="Saltar introducción"
              style={({ pressed }) => [styles.skipButton, pressed && styles.pressed]}
            >
              <Text style={styles.skipText}>Saltar</Text>
            </Pressable>
          </View>

          {current ? (
            <View style={styles.body}>
              <Text style={styles.tag}>{current.tag}</Text>
              <Text style={styles.title}>{current.title}</Text>
              <Text style={styles.description}>{current.description}</Text>
            </View>
          ) : null}

          <View style={styles.progressDots}>
            {ONBOARDING_SLIDES.map((slide, idx) => (
              <View
                key={slide.title}
                style={[styles.dot, idx === stepIndex && styles.dotActive]}
              />
            ))}
          </View>

          <Pressable
            onPress={handleNext}
            accessibilityRole="button"
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.primaryButtonText}>
              {isLastStep ? 'Empezar a fotografiar' : 'Siguiente'}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(11, 13, 18, 0.84)',
    padding: spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.lg,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepIndicator: {
    ...typography.monoMetric,
    color: colors.textSecondary,
  },
  skipButton: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  skipText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  body: {
    gap: spacing.sm,
  },
  tag: {
    ...typography.caption,
    color: colors.accent,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
  },
  progressDots: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  dot: {
    width: 18,
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.borderSubtle,
  },
  dotActive: {
    width: 28,
    backgroundColor: colors.accent,
  },
  primaryButton: {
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
  pressed: {
    opacity: 0.85,
  },
});
