import React, { useMemo } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, StyleSheet, Text } from 'react-native';
import { createPoseLensContainer, type PoseLensContainer } from '@infrastructure/index';
import { CameraStudioContainer } from '@presentation/screens/CameraStudioContainer';
import { colors, spacing, typography } from '@presentation/theme/tokens';

export default function App(): React.JSX.Element {
  // Dot notation is required by babel-preset-expo for static EXPO_PUBLIC_* env inlining.
  const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
  const model = process.env.EXPO_PUBLIC_GEMINI_MODEL;

  const containerResult = useMemo<{
    readonly container: PoseLensContainer | null;
    readonly error: string | null;
  }>(() => {
    try {
      const options = {
        ...(apiKey !== undefined ? { geminiApiKey: apiKey } : {}),
        ...(model !== undefined ? { geminiModel: model } : {}),
      };
      return { container: createPoseLensContainer(options), error: null };
    } catch (error) {
      return {
        container: null,
        error: error instanceof Error ? error.message : 'Error de inicialización.',
      };
    }
  }, [apiKey, model]);

  if (!containerResult.container) {
    return (
      <SafeAreaView style={styles.errorScreen}>
        <StatusBar style="light" />
        <Text style={styles.title}>No se pudo iniciar PoseLens</Text>
        <Text style={styles.description}>
          Ocurrió un error al preparar los módulos locales de la aplicación.
        </Text>
        {containerResult.error ? <Text style={styles.detail}>{containerResult.error}</Text> : null}
      </SafeAreaView>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <CameraStudioContainer container={containerResult.container} />
    </>
  );
}

const styles = StyleSheet.create({
  errorScreen: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  detail: {
    ...typography.caption,
    color: colors.danger,
    textAlign: 'center',
  },
});
