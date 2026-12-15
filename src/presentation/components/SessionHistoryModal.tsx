import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { CurationSessionRecord } from '@domain/index';
import {
  colors,
  MIN_TOUCH_TARGET_DP,
  radii,
  spacing,
  typography,
} from '@presentation/theme/tokens';

export interface SessionHistoryModalProps {
  readonly visible: boolean;
  readonly records: readonly CurationSessionRecord[];
  readonly onClose: () => void;
  readonly onClearHistory: () => void;
}

function formatTimestamp(epochMs: number): string {
  const date = new Date(epochMs);
  return date.toLocaleString('es-ES', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function SessionHistoryModal({
  visible,
  records,
  onClose,
  onClearHistory,
}: SessionHistoryModalProps): React.JSX.Element {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Historial de sesiones</Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Cerrar historial"
              style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
            >
              <Text style={styles.closeText}>Cerrar</Text>
            </Pressable>
          </View>

          {records.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>
                Aún no hay ráfagas evaluadas. Las sesiones recientes aparecerán aquí.
              </Text>
            </View>
          ) : (
            <>
              <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
                {records.map((item) => (
                  <View key={item.id} style={styles.row}>
                    <View style={styles.rowTop}>
                      <Text style={styles.dateText}>{formatTimestamp(item.createdAtEpochMs)}</Text>
                      <Text style={styles.avgScore}>Prom. {item.averageScore}/100</Text>
                    </View>
                    <Text style={styles.countsText}>
                      {item.totalShots} fotos · {item.postCount} publicar · {item.keepCount}{' '}
                      conservar · {item.deleteCount} descartar
                    </Text>
                    {item.topShotId ? (
                      <Text style={styles.topPickText}>Mejor toma: {item.topShotId}</Text>
                    ) : null}
                  </View>
                ))}
              </ScrollView>

              <Pressable
                onPress={onClearHistory}
                accessibilityRole="button"
                style={({ pressed }) => [styles.clearBtn, pressed && styles.pressed]}
              >
                <Text style={styles.clearText}>Limpiar historial</Text>
              </Pressable>
            </>
          )}
        </View>
      </View>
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
    maxHeight: '80%',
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
    color: colors.accent,
  },
  emptyBox: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  list: {
    gap: spacing.sm,
  },
  row: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  avgScore: {
    ...typography.monoMetric,
    color: colors.accent,
  },
  countsText: {
    ...typography.body,
    color: colors.textPrimary,
  },
  topPickText: {
    ...typography.caption,
    color: colors.success,
  },
  clearBtn: {
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearText: {
    ...typography.caption,
    color: colors.danger,
  },
  pressed: {
    opacity: 0.85,
  },
});
