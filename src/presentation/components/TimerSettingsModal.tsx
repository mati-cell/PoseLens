import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  type CaptureTimerSeconds,
  INTERVAL_GAP_SECONDS_OPTIONS,
  INTERVAL_SHOT_COUNT_OPTIONS,
  type IntervalGapSeconds,
  type IntervalometerConfig,
  IntervalometerPolicy,
  type IntervalShotCount,
  TIMER_SECONDS_OPTIONS,
} from '@domain/index';
import { TimerIcon } from '@presentation/components/StudioIcons';
import {
  colors,
  MIN_TOUCH_TARGET_DP,
  radii,
  spacing,
  typography,
} from '@presentation/theme/tokens';

export interface TimerSettingsModalProps {
  readonly visible: boolean;
  readonly config: IntervalometerConfig;
  readonly onChangeConfig: (next: IntervalometerConfig) => void;
  readonly onReset: () => void;
  readonly onClose: () => void;
}

function formatLeadInLabel(seconds: CaptureTimerSeconds): string {
  return seconds === 0 ? '0s' : `${seconds}s`;
}

export function TimerSettingsModal({
  visible,
  config,
  onChangeConfig,
  onReset,
  onClose,
}: TimerSettingsModalProps): React.JSX.Element {
  const armed = IntervalometerPolicy.isArmed(config);
  const intervalActive = IntervalometerPolicy.isIntervalActive(config);
  const summary = IntervalometerPolicy.formatConfigSummary(config);

  const selectLeadIn = (leadInSeconds: CaptureTimerSeconds): void => {
    onChangeConfig({ ...config, leadInSeconds });
  };

  const selectShotCount = (shotCount: IntervalShotCount): void => {
    onChangeConfig({ ...config, shotCount });
  };

  const selectIntervalSeconds = (intervalSeconds: IntervalGapSeconds): void => {
    onChangeConfig({ ...config, intervalSeconds });
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFillObject}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cerrar ajustes de temporizador"
        />

        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Temporizador e intervalómetro</Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Cerrar temporizador"
              style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
            >
              <Text style={styles.closeText}>Cerrar</Text>
            </Pressable>
          </View>

          <View style={[styles.summaryCard, armed && styles.summaryCardActive]}>
            <TimerIcon size={18} color={armed ? colors.accent : colors.textSecondary} />
            <Text style={[styles.summaryText, armed && styles.summaryTextActive]}>
              {summary}
            </Text>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sections}>
            <View style={styles.group}>
              <Text style={styles.groupLabel}>Espera inicial</Text>
              <View style={styles.segmentedRow}>
                {TIMER_SECONDS_OPTIONS.map((seconds) => {
                  const selected = config.leadInSeconds === seconds;
                  return (
                    <Pressable
                      key={seconds}
                      onPress={() => selectLeadIn(seconds)}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      accessibilityLabel={
                        seconds === 0
                          ? 'Sin espera inicial'
                          : `Espera inicial de ${seconds} segundos`
                      }
                      style={({ pressed }) => [
                        styles.segmentBtn,
                        selected && styles.segmentBtnActive,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text
                        style={[
                          styles.segmentText,
                          selected && styles.segmentTextActive,
                        ]}
                      >
                        {formatLeadInLabel(seconds)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.group}>
              <Text style={styles.groupLabel}>Cantidad de tomas</Text>
              <View style={styles.segmentedRow}>
                {INTERVAL_SHOT_COUNT_OPTIONS.map((count) => {
                  const selected = config.shotCount === count;
                  return (
                    <Pressable
                      key={count}
                      onPress={() => selectShotCount(count)}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      accessibilityLabel={
                        count === 1 ? '1 foto' : `${count} fotos automáticas`
                      }
                      style={({ pressed }) => [
                        styles.segmentBtn,
                        selected && styles.segmentBtnActive,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text
                        style={[
                          styles.segmentText,
                          selected && styles.segmentTextActive,
                        ]}
                      >
                        {count === 1 ? '1 foto' : `${count}×`}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.group}>
              <Text style={styles.groupLabel}>Intervalo entre tomas</Text>
              {intervalActive ? (
                <View style={styles.segmentedRow}>
                  {INTERVAL_GAP_SECONDS_OPTIONS.map((gapSeconds) => {
                    const selected = config.intervalSeconds === gapSeconds;
                    return (
                      <Pressable
                        key={gapSeconds}
                        onPress={() => selectIntervalSeconds(gapSeconds)}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        accessibilityLabel={`Esperar ${gapSeconds} segundos entre fotos`}
                        style={({ pressed }) => [
                          styles.segmentBtn,
                          selected && styles.segmentBtnActive,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text
                          style={[
                            styles.segmentText,
                            selected && styles.segmentTextActive,
                          ]}
                        >
                          {gapSeconds}s
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : (
                <View style={styles.helperBox}>
                  <Text style={styles.helperText}>
                    Selecciona 3×, 5× u 8× tomas arriba para activar capturas automáticas con pausa
                    entre poses.
                  </Text>
                </View>
              )}
            </View>
          </ScrollView>

          <View style={styles.actionsRow}>
            {armed ? (
              <Pressable
                onPress={onReset}
                accessibilityRole="button"
                accessibilityLabel="Desactivar temporizador e intervalómetro"
                style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
              >
                <Text style={styles.secondaryBtnText}>Desactivar</Text>
              </Pressable>
            ) : null}

            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
            >
              <Text style={styles.primaryBtnText}>Listo</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(8, 9, 12, 0.86)',
    padding: spacing.md,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '85%',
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
    gap: spacing.sm,
  },
  title: {
    ...typography.section,
    fontSize: 18,
    color: colors.textPrimary,
    flex: 1,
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
  summaryCard: {
    minHeight: 46,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  summaryCardActive: {
    borderColor: colors.floatingPillActiveBorder,
    backgroundColor: 'rgba(245, 166, 35, 0.08)',
  },
  summaryText: {
    ...typography.body,
    color: colors.textSecondary,
    flex: 1,
  },
  summaryTextActive: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  sections: {
    gap: spacing.md,
    paddingBottom: spacing.xs,
  },
  group: {
    gap: spacing.xs,
  },
  groupLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  segmentedRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  segmentBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  segmentBtnActive: {
    borderColor: colors.floatingPillActiveBorder,
    backgroundColor: colors.floatingPillActiveBg,
  },
  segmentText: {
    ...typography.monoMetric,
    color: colors.textPrimary,
  },
  segmentTextActive: {
    color: colors.accent,
  },
  helperBox: {
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
  },
  helperText: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 17,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  secondaryBtn: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    ...typography.caption,
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  primaryBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    ...typography.section,
    color: colors.textOnAccent,
  },
  pressed: {
    opacity: 0.82,
  },
});
