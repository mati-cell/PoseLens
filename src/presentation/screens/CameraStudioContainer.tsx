import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions, type CameraType } from 'expo-camera';
import {
  type CameraFlashMode,
  CameraFlashPolicy,
  type CuratedShotResult,
  type CurationSessionRecord,
  type GeminiKeyStatus,
  LIVE_HUD_JPEG_QUALITY,
  LIVE_HUD_MAX_IMAGE_EDGE_PX,
  type ShotCandidate,
  type SoftLightConfig,
  type StudioPreferences,
} from '@domain/index';
import type { PoseLensContainer } from '@infrastructure/index';
import { StudioScreen } from '@presentation/screens/StudioScreen';
import {
  colors,
  MIN_TOUCH_TARGET_DP,
  radii,
  spacing,
  typography,
} from '@presentation/theme/tokens';

const FALLBACK_BURST_SHOT_COUNT = 4;

export interface CameraStudioContainerProps {
  readonly container: PoseLensContainer;
}

export function CameraStudioContainer({
  container,
}: CameraStudioContainerProps): React.JSX.Element {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('front');
  const [zoom, setZoom] = useState(0);
  const [flashMode, setFlashMode] = useState<CameraFlashMode>('off');
  const [initialPreferences, setInitialPreferences] = useState<StudioPreferences | null>(null);
  const [sessionHistory, setSessionHistory] = useState<readonly CurationSessionRecord[]>([]);
  const [geminiKeyStatus, setGeminiKeyStatus] = useState<GeminiKeyStatus>(() =>
    container.geminiKeyUseCase.getStatus(),
  );
  const cameraRef = useRef<CameraView | null>(null);

  useEffect(() => {
    let mounted = true;
    void Promise.all([
      container.preferencesUseCase.loadPreferences(),
      container.sessionHistoryUseCase.loadHistory(),
      container.geminiKeyUseCase.initialize(),
    ]).then(([prefs, history, keyStatus]) => {
      if (mounted) {
        setInitialPreferences(prefs);
        setFlashMode(CameraFlashPolicy.sanitize(prefs.flashMode));
        setSessionHistory(history);
        setGeminiKeyStatus(keyStatus);
      }
    });
    return () => {
      mounted = false;
    };
  }, [
    container.geminiKeyUseCase,
    container.preferencesUseCase,
    container.sessionHistoryUseCase,
  ]);

  const handlePreferencesChange = useCallback(
    (prefs: StudioPreferences) => {
      void container.preferencesUseCase.savePreferences(prefs);
    },
    [container.preferencesUseCase],
  );

  const captureSinglePhoto = useCallback(async (): Promise<string> => {
    const camera = cameraRef.current;
    if (!camera) {
      throw new Error('La cámara aún no está lista.');
    }

    const photo = await camera.takePictureAsync({ quality: 0.9 });
    if (!photo) {
      throw new Error('No se pudo capturar la foto.');
    }

    await container.manageShotUseCase.saveShot(photo.uri);
    return photo.uri;
  }, [container.manageShotUseCase]);

  const captureNormalizedFrame = useCallback(async () => {
    const camera = cameraRef.current;
    if (!camera) {
      throw new Error('La cámara aún no está lista.');
    }

    const photo = await camera.takePictureAsync({ quality: 0.45, skipProcessing: true });
    if (!photo) {
      throw new Error('No se pudo capturar el encuadre.');
    }

    return container.imageNormalizer.normalizeForAnalysis({
      uri: photo.uri,
      width: photo.width,
      height: photo.height,
      maxEdgePx: LIVE_HUD_MAX_IMAGE_EDGE_PX,
      compress: LIVE_HUD_JPEG_QUALITY,
    });
  }, [container.imageNormalizer]);

  const captureBurst = useCallback(
    async (
      shotCount = FALLBACK_BURST_SHOT_COUNT,
      onShotCaptured?: (current: number, total: number) => void,
    ): Promise<readonly ShotCandidate[]> => {
      const camera = cameraRef.current;
      if (!camera) {
        throw new Error('La cámara aún no está lista.');
      }

      const shots: ShotCandidate[] = [];
      for (let idx = 0; idx < shotCount; idx += 1) {
        const photo = await camera.takePictureAsync({ quality: 0.75, skipProcessing: true });
        if (!photo) {
          throw new Error(`No se pudo capturar la toma ${idx + 1}.`);
        }
        shots.push({
          id: `toma-${idx + 1}`,
          uri: photo.uri,
          capturedAtEpochMs: Date.now(),
          width: photo.width,
          height: photo.height,
        });
        onShotCaptured?.(idx + 1, shotCount);
      }

      return shots;
    },
    [],
  );

  const handleRecordSession = useCallback(
    async (results: readonly CuratedShotResult[]) => {
      const updated = await container.sessionHistoryUseCase.recordSession(results);
      setSessionHistory(updated);
    },
    [container.sessionHistoryUseCase],
  );

  const handleClearHistory = useCallback(async () => {
    await container.sessionHistoryUseCase.clearHistory();
    setSessionHistory([]);
  }, [container.sessionHistoryUseCase]);

  const handleSaveGeminiKey = useCallback(
    async (rawKey: string) => {
      const updated = await container.geminiKeyUseCase.saveUserApiKey(rawKey);
      setGeminiKeyStatus(updated);
    },
    [container.geminiKeyUseCase],
  );

  const handleClearGeminiKey = useCallback(async () => {
    const updated = await container.geminiKeyUseCase.clearUserApiKey();
    setGeminiKeyStatus(updated);
  }, [container.geminiKeyUseCase]);

  const handleSoftLightChange = useCallback(
    (config: SoftLightConfig) => {
      void container.brightnessAdapter.syncWithConfig(config);
    },
    [container.brightnessAdapter],
  );

  const handleHapticCue = useCallback(
    (kind: 'light' | 'success') => {
      if (kind === 'success') {
        void container.hapticsAdapter.triggerSuccess();
        return;
      }
      void container.hapticsAdapter.triggerLight();
    },
    [container.hapticsAdapter],
  );

  const effectiveFlash = CameraFlashPolicy.resolveEffectiveFlash(flashMode, facing);

  const renderViewfinder = useCallback(
    () => (
      <View style={StyleSheet.absoluteFillObject}>
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFillObject}
          facing={facing}
          flash={effectiveFlash}
          zoom={zoom}
        />
      </View>
    ),
    [effectiveFlash, facing, zoom],
  );

  const toggleFacing = useCallback(() => {
    setFacing((prev) => (prev === 'front' ? 'back' : 'front'));
  }, []);

  if (!permission || !initialPreferences) {
    return (
      <SafeAreaView style={styles.centeredScreen}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.stateText}>Verificando permisos de cámara…</Text>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.centeredScreen}>
        <Text style={styles.title}>Permiso de cámara requerido</Text>
        <Text style={styles.stateText}>
          PoseLens necesita acceso a la cámara para mostrar guías de pose y analizar tus tomas.
        </Text>
        <Pressable
          onPress={() => void requestPermission()}
          accessibilityRole="button"
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
        >
          <Text style={styles.primaryButtonText}>Permitir cámara</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <StudioScreen
      coachUseCase={container.coachUseCase}
      curateBurstUseCase={container.curateBurstUseCase}
      renderViewfinder={renderViewfinder}
      cameraFacing={facing}
      onToggleCameraFacing={toggleFacing}
      onFlashModeChange={setFlashMode}
      onSoftLightChange={handleSoftLightChange}
      onZoomChange={setZoom}
      onHapticCue={handleHapticCue}
      horizonSensor={container.horizonSensorAdapter}
      initialPreferences={initialPreferences}
      onPreferencesChange={handlePreferencesChange}
      sessionHistory={sessionHistory}
      geminiKeyStatus={geminiKeyStatus}
      onSaveGeminiKey={handleSaveGeminiKey}
      onClearGeminiKey={handleClearGeminiKey}
      onRecordSession={handleRecordSession}
      onClearSessionHistory={handleClearHistory}
      onCapturePhotoRequest={captureSinglePhoto}
      onCaptureFrameRequest={captureNormalizedFrame}
      onCaptureBurstRequest={captureBurst}
      onSaveShotRequest={(uri) => container.manageShotUseCase.saveShot(uri)}
      onDiscardShotRequest={(uri) => container.manageShotUseCase.discardShot(uri)}
      onDiscardBatchRequest={async (uris) => container.manageShotUseCase.discardAll(uris)}
    />
  );
}

const styles = StyleSheet.create({
  centeredScreen: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  stateText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  primaryButton: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.xl,
    borderRadius: radii.md,
    backgroundColor: colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonText: {
    ...typography.section,
    color: colors.textOnAccent,
  },
  pressed: {
    opacity: 0.85,
  },
});
