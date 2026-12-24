import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { GeminiKeyStatus } from '@domain/index';
import {
  ChevronIcon,
  GuideBookIcon,
  HistoryIcon,
  KeyIcon,
  SparkleCoachIcon,
} from '@presentation/components/StudioIcons';
import {
  colors,
  MIN_TOUCH_TARGET_DP,
  radii,
  spacing,
  typography,
} from '@presentation/theme/tokens';

export interface StudioToolsModalProps {
  readonly visible: boolean;
  readonly liveCoachActive: boolean;
  readonly voiceEnabled: boolean;
  readonly canConfigureGeminiKey: boolean;
  readonly geminiKeyStatus: GeminiKeyStatus;
  readonly sessionCount: number;
  readonly onToggleLiveCoach: () => void;
  readonly onToggleVoice: () => void;
  readonly onOpenGeminiKey: () => void;
  readonly onOpenHistory: () => void;
  readonly onOpenOnboarding: () => void;
  readonly onClose: () => void;
}

export function StudioToolsModal({
  visible,
  liveCoachActive,
  voiceEnabled,
  canConfigureGeminiKey,
  geminiKeyStatus,
  sessionCount,
  onToggleLiveCoach,
  onToggleVoice,
  onOpenGeminiKey,
  onOpenHistory,
  onOpenOnboarding,
  onClose,
}: StudioToolsModalProps): React.JSX.Element {
  const sessionSubtitle =
    sessionCount === 0
      ? 'Sin ráfagas guardadas todavía'
      : sessionCount === 1
        ? '1 sesión registrada'
        : `${sessionCount} sesiones registradas`;

  const geminiSubtitle = geminiKeyStatus.configured
    ? geminiKeyStatus.maskedPreview
      ? `Configurada · ${geminiKeyStatus.maskedPreview}`
      : 'Configurada y lista para usar'
    : 'Opcional · necesaria solo para Coach IA y Best Shots';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFillObject}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cerrar herramientas de estudio"
        />

        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Estudio</Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Cerrar menú de estudio"
              style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
            >
              <Text style={styles.closeText}>Cerrar</Text>
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
            <Pressable
              onPress={onToggleLiveCoach}
              accessibilityRole="switch"
              accessibilityState={{ checked: liveCoachActive }}
              accessibilityLabel="Alternar Coach IA en vivo"
              style={({ pressed }) => [
                styles.row,
                liveCoachActive && styles.rowActive,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.rowIconWrap}>
                <SparkleCoachIcon
                  size={18}
                  color={liveCoachActive ? colors.accent : colors.textPrimary}
                />
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle}>Coach IA en vivo</Text>
                <Text style={styles.rowSubtitle}>
                  Indicaciones breves en tiempo real sobre tu encuadre
                </Text>
              </View>
              <View style={[styles.statusBadge, liveCoachActive && styles.statusBadgeActive]}>
                <Text style={[styles.statusText, liveCoachActive && styles.statusTextActive]}>
                  {liveCoachActive ? 'Activo' : 'Off'}
                </Text>
              </View>
            </Pressable>

            <Pressable
              onPress={onToggleVoice}
              accessibilityRole="switch"
              accessibilityState={{ checked: voiceEnabled }}
              accessibilityLabel="Alternar voz del Coach IA"
              style={({ pressed }) => [
                styles.row,
                voiceEnabled && styles.rowActive,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.rowIconWrap}>
                <SparkleCoachIcon
                  size={16}
                  color={voiceEnabled ? colors.accent : colors.textSecondary}
                />
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle}>Voz del asistente</Text>
                <Text style={styles.rowSubtitle}>
                  Lee las indicaciones del Coach IA en voz alta
                </Text>
              </View>
              <View style={[styles.statusBadge, voiceEnabled && styles.statusBadgeActive]}>
                <Text style={[styles.statusText, voiceEnabled && styles.statusTextActive]}>
                  {voiceEnabled ? 'Activa' : 'Off'}
                </Text>
              </View>
            </Pressable>

            {canConfigureGeminiKey ? (
              <Pressable
                onPress={() => {
                  onClose();
                  onOpenGeminiKey();
                }}
                accessibilityRole="button"
                accessibilityLabel="Configurar clave de Google Gemini"
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              >
                <View style={styles.rowIconWrap}>
                  <KeyIcon
                    size={17}
                    color={geminiKeyStatus.configured ? colors.accent : colors.textPrimary}
                  />
                </View>
                <View style={styles.rowBody}>
                  <Text style={styles.rowTitle}>Clave de Google Gemini</Text>
                  <Text style={styles.rowSubtitle}>{geminiSubtitle}</Text>
                </View>
                <ChevronIcon direction="right" size={17} color={colors.textSecondary} />
              </Pressable>
            ) : null}

            <Pressable
              onPress={() => {
                onClose();
                onOpenHistory();
              }}
              accessibilityRole="button"
              accessibilityLabel="Abrir historial de sesiones"
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <View style={styles.rowIconWrap}>
                <HistoryIcon size={17} color={colors.textPrimary} />
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle}>Historial de sesiones</Text>
                <Text style={styles.rowSubtitle}>{sessionSubtitle}</Text>
              </View>
              <ChevronIcon direction="right" size={17} color={colors.textSecondary} />
            </Pressable>

            <Pressable
              onPress={() => {
                onClose();
                onOpenOnboarding();
              }}
              accessibilityRole="button"
              accessibilityLabel="Abrir guía rápida de uso"
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <View style={styles.rowIconWrap}>
                <GuideBookIcon size={17} color={colors.textPrimary} />
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle}>Guía rápida</Text>
                <Text style={styles.rowSubtitle}>
                  Repasar gestos sobre el overlay, horizonte y luz suave
                </Text>
              </View>
              <ChevronIcon direction="right" size={17} color={colors.textSecondary} />
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(8, 9, 12, 0.84)',
    padding: spacing.md,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '82%',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    borderRadius: radii.lg,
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
  closeBtn: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  closeText: {
    ...typography.caption,
    fontSize: 13,
    color: colors.accent,
  },
  list: {
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  row: {
    minHeight: 56,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  rowActive: {
    borderColor: colors.floatingPillActiveBorder,
    backgroundColor: 'rgba(245, 166, 35, 0.08)',
  },
  rowIconWrap: {
    width: 32,
    height: 32,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  rowSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    backgroundColor: colors.floatingPillBg,
  },
  statusBadgeActive: {
    borderColor: colors.floatingPillActiveBorder,
    backgroundColor: colors.floatingPillActiveBg,
  },
  statusText: {
    ...typography.monoMetric,
    fontSize: 11,
    color: colors.textSecondary,
  },
  statusTextActive: {
    color: colors.accent,
  },
  pressed: {
    opacity: 0.82,
  },
});
