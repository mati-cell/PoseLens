import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { LastCapturedShot } from '@domain/index';
import { TrashIcon } from '@presentation/components/StudioIcons';
import {
  colors,
  MIN_TOUCH_TARGET_DP,
  radii,
  spacing,
  typography,
} from '@presentation/theme/tokens';

export interface LastShotReviewModalProps {
  readonly visible: boolean;
  readonly shot: LastCapturedShot | null;
  readonly isDeleting?: boolean;
  readonly onDiscardShot: (uri: string) => Promise<void>;
  readonly onClose: () => void;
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
  onDiscardShot,
  onClose,
}: LastShotReviewModalProps): React.JSX.Element {
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);
  const [imageLoadFailed, setImageLoadFailed] = useState(false);

  useEffect(() => {
    setConfirmingDiscard(false);
    setImageLoadFailed(false);
  }, [shot?.uri, visible]);

  const handleClose = (): void => {
    if (isDeleting) {
      return;
    }
    setConfirmingDiscard(false);
    onClose();
  };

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

        <View style={styles.previewFrame}>
          {shot && !imageLoadFailed ? (
            <Image
              source={{ uri: shot.uri }}
              style={styles.previewImage}
              resizeMode="contain"
              onError={() => setImageLoadFailed(true)}
            />
          ) : (
            <View style={styles.emptyPreview}>
              <Text style={styles.emptyTitle}>Vista previa no disponible</Text>
              <Text style={styles.emptySubtitle}>
                La captura ya no está disponible en la caché temporal del dispositivo.
              </Text>
            </View>
          )}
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
  previewFrame: {
    flex: 1,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    backgroundColor: '#050608',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  emptyPreview: {
    padding: spacing.xl,
    alignItems: 'center',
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
