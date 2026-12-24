import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { type GeminiKeyStatus, POSE_GUIDE_IDS } from '@domain/index';
import { EyeIcon, KeyIcon } from '@presentation/components/StudioIcons';
import {
  colors,
  MIN_TOUCH_TARGET_DP,
  radii,
  spacing,
  typography,
} from '@presentation/theme/tokens';

export interface GeminiKeyModalProps {
  readonly visible: boolean;
  readonly status: GeminiKeyStatus;
  readonly promptReason?: string | null;
  readonly onSaveKey: (apiKey: string) => Promise<void>;
  readonly onClearKey: () => Promise<void>;
  readonly onHapticCue?: ((kind: 'light' | 'success') => void) | undefined;
  readonly onClose: () => void;
}

function describeKeySource(status: GeminiKeyStatus): string {
  if (status.source === 'USER') {
    return `Activa · ${status.maskedPreview ?? 'guardada'} (guardada en este dispositivo)`;
  }
  if (status.source === 'ENV') {
    return `Activa · ${status.maskedPreview ?? 'compilación'} (definida en la build)`;
  }
  return `Sin clave configurada · La cámara y las ${POSE_GUIDE_IDS.length} poses funcionan sin conexión`;
}

export function GeminiKeyModal({
  visible,
  status,
  promptReason = null,
  onSaveKey,
  onClearKey,
  onHapticCue,
  onClose,
}: GeminiKeyModalProps): React.JSX.Element {
  const [draftKey, setDraftKey] = useState('');
  const [showCharacters, setShowCharacters] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setDraftKey('');
      setShowCharacters(false);
      setErrorMessage(null);
    }
  }, [visible]);

  const handleClose = (): void => {
    if (isSaving) {
      return;
    }
    onClose();
  };

  const handleSave = async (): Promise<void> => {
    setIsSaving(true);
    setErrorMessage(null);
    try {
      await onSaveKey(draftKey);
      onHapticCue?.('success');
      setDraftKey('');
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'No se pudo guardar la clave de Gemini.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleClear = async (): Promise<void> => {
    setIsSaving(true);
    setErrorMessage(null);
    try {
      await onClearKey();
      onHapticCue?.('light');
      setDraftKey('');
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'No se pudo borrar la clave guardada.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.backdrop}
      >
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <KeyIcon size={18} color={colors.accent} />
              <Text style={styles.title}>Clave de Gemini (IA)</Text>
            </View>
            <Pressable
              onPress={handleClose}
              disabled={isSaving}
              accessibilityRole="button"
              accessibilityLabel="Cerrar configuración de clave Gemini"
              style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
            >
              <Text style={styles.closeText}>Cerrar</Text>
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollBody}
          >
            {promptReason ? (
              <View style={styles.promptBanner}>
                <Text style={styles.promptText}>{promptReason}</Text>
              </View>
            ) : null}

            <View
              style={[
                styles.statusCard,
                status.configured ? styles.statusCardActive : styles.statusCardEmpty,
              ]}
            >
              <Text
                style={[
                  styles.statusHeading,
                  status.configured ? styles.statusHeadingActive : styles.statusHeadingMuted,
                ]}
              >
                {status.configured ? 'IA lista para usar' : 'IA en pausa (opcional)'}
              </Text>
              <Text style={styles.statusBody}>{describeKeySource(status)}</Text>
            </View>

            <Text style={styles.helperText}>
              Genera una clave gratuita en Google AI Studio (aistudio.google.com) y pégala aquí.
              Se almacena únicamente de forma local en tu dispositivo.
            </Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.inputLabel}>API Key de Google Gemini</Text>
              <View style={styles.inputWrap}>
                <TextInput
                  value={draftKey}
                  onChangeText={(text) => {
                    setDraftKey(text);
                    if (errorMessage) {
                      setErrorMessage(null);
                    }
                  }}
                  placeholder="AIzaSy…"
                  placeholderTextColor={colors.textSecondary}
                  autoCapitalize="none"
                  autoCorrect={false}
                  secureTextEntry={!showCharacters}
                  editable={!isSaving}
                  accessibilityLabel="API Key de Google Gemini"
                  style={styles.textInput}
                />
                <Pressable
                  onPress={() => setShowCharacters((prev) => !prev)}
                  accessibilityRole="button"
                  accessibilityLabel={showCharacters ? 'Ocultar clave' : 'Mostrar clave'}
                  style={({ pressed }) => [styles.eyeBtn, pressed && styles.pressed]}
                >
                  <EyeIcon visible={showCharacters} size={18} color={colors.textSecondary} />
                </Pressable>
              </View>
            </View>

            {errorMessage ? (
              <View style={styles.errorBox} accessibilityLiveRegion="polite">
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            <View style={styles.actions}>
              <Pressable
                onPress={() => void handleSave()}
                disabled={isSaving}
                accessibilityRole="button"
                accessibilityLabel="Guardar clave de Gemini"
                style={({ pressed }) => [
                  styles.primaryBtn,
                  isSaving && styles.disabledBtn,
                  pressed && styles.pressed,
                ]}
              >
                {isSaving ? (
                  <ActivityIndicator size="small" color={colors.textOnAccent} />
                ) : (
                  <Text style={styles.primaryBtnText}>Guardar clave</Text>
                )}
              </Pressable>

              {status.source === 'USER' ? (
                <Pressable
                  onPress={() => void handleClear()}
                  disabled={isSaving}
                  accessibilityRole="button"
                  accessibilityLabel="Borrar clave guardada"
                  style={({ pressed }) => [
                    styles.clearBtn,
                    isSaving && styles.disabledBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.clearBtnText}>Borrar clave guardada en el dispositivo</Text>
                </Pressable>
              ) : null}
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(11, 13, 18, 0.84)',
    padding: spacing.lg,
    justifyContent: 'center',
  },
  sheet: {
    maxHeight: '85%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  titleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: {
    ...typography.section,
    color: colors.textPrimary,
  },
  closeBtn: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  closeText: {
    ...typography.caption,
    color: colors.accent,
    fontWeight: '600',
  },
  scrollBody: {
    gap: spacing.md,
  },
  promptBanner: {
    backgroundColor: 'rgba(245, 166, 35, 0.14)',
    borderWidth: 1,
    borderColor: colors.floatingPillActiveBorder,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  promptText: {
    ...typography.body,
    color: colors.accent,
  },
  statusCard: {
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: 4,
  },
  statusCardActive: {
    backgroundColor: 'rgba(46, 196, 182, 0.10)',
    borderColor: 'rgba(46, 196, 182, 0.45)',
  },
  statusCardEmpty: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.borderSubtle,
  },
  statusHeading: {
    ...typography.caption,
    fontWeight: '600',
  },
  statusHeadingActive: {
    color: colors.success,
  },
  statusHeadingMuted: {
    color: colors.textPrimary,
  },
  statusBody: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  helperText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  fieldGroup: {
    gap: spacing.xs,
  },
  inputLabel: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.sm,
    paddingLeft: spacing.md,
  },
  textInput: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET_DP,
    color: colors.textPrimary,
    fontSize: 14,
  },
  eyeBtn: {
    width: MIN_TOUCH_TARGET_DP,
    height: MIN_TOUCH_TARGET_DP,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBox: {
    backgroundColor: 'rgba(230, 57, 70, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(230, 57, 70, 0.45)',
    borderRadius: radii.sm,
    padding: spacing.sm,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
  },
  actions: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  primaryBtn: {
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  primaryBtnText: {
    ...typography.section,
    fontSize: 15,
    color: colors.textOnAccent,
  },
  clearBtn: {
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: 'rgba(230, 57, 70, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  clearBtnText: {
    ...typography.caption,
    color: colors.danger,
    fontWeight: '600',
  },
  disabledBtn: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.78,
  },
});
