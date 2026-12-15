import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { CurateBurstSummary } from '@application/index';
import type { CuratedShotCategory, CuratedShotResult } from '@domain/index';
import {
  colors,
  MIN_TOUCH_TARGET_DP,
  radii,
  spacing,
  typography,
} from '@presentation/theme/tokens';

export interface BurstCurationSheetProps {
  readonly summary: CurateBurstSummary | null;
  readonly isCurating: boolean;
  readonly errorMessage: string | null;
  readonly onRetry?: () => void;
}

const CATEGORY_LABELS: Record<CuratedShotCategory, string> = {
  POST: 'Publicar',
  KEEP: 'Conservar',
  DELETE: 'Descartar',
};

function resolveCategoryColor(category: CuratedShotCategory): string {
  if (category === 'POST') {
    return colors.accent;
  }
  if (category === 'KEEP') {
    return colors.success;
  }
  return colors.danger;
}

function CuratedShotRow({ item }: { readonly item: CuratedShotResult }): React.JSX.Element {
  const badgeColor = resolveCategoryColor(item.category);

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.categoryBadge, { borderColor: badgeColor }]}>
          <Text style={[styles.categoryText, { color: badgeColor }]}>
            {CATEGORY_LABELS[item.category]}
          </Text>
        </View>
        <Text style={styles.scoreText}>{item.score}/100</Text>
      </View>
      <Text style={styles.shotIdText}>{item.shotId}</Text>
      <Text style={styles.rationaleText}>{item.rationale}</Text>
    </View>
  );
}

export function BurstCurationSheet({
  summary,
  isCurating,
  errorMessage,
  onRetry,
}: BurstCurationSheetProps): React.JSX.Element {
  if (isCurating) {
    return (
      <View style={styles.stateBox}>
        <ActivityIndicator size="small" color={colors.accent} />
        <Text style={styles.stateText}>Evaluando ráfaga y seleccionando mejores tomas…</Text>
      </View>
    );
  }

  if (errorMessage) {
    return (
      <View style={styles.stateBox}>
        <Text style={styles.errorText}>{errorMessage}</Text>
        {onRetry ? (
          <Pressable
            onPress={onRetry}
            accessibilityRole="button"
            style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
          >
            <Text style={styles.retryButtonText}>Reintentar curaduría</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  if (!summary || summary.results.length === 0) {
    return (
      <View style={styles.stateBox}>
        <Text style={styles.stateText}>
          Captura una ráfaga de 2 a 10 fotos para ver la clasificación inteligente.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.summaryRow}>
        <Text style={styles.summaryTitle}>Mejores tomas</Text>
        <Text style={styles.summaryCounts}>
          {summary.postShots.length} publicar · {summary.keepShots.length} conservar ·{' '}
          {summary.deleteShots.length} descartar
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {summary.results.map((item) => (
          <CuratedShotRow key={item.shotId} item={item} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  summaryTitle: {
    ...typography.section,
    color: colors.textPrimary,
  },
  summaryCounts: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  list: {
    gap: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    borderWidth: 1,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  categoryText: {
    ...typography.caption,
  },
  scoreText: {
    ...typography.monoMetric,
    color: colors.textPrimary,
  },
  shotIdText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  rationaleText: {
    ...typography.body,
    color: colors.textPrimary,
  },
  stateBox: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.md,
  },
  stateText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  errorText: {
    ...typography.body,
    color: colors.danger,
    textAlign: 'center',
  },
  retryButton: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.sm,
    backgroundColor: colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  retryButtonText: {
    ...typography.caption,
    color: colors.textOnAccent,
  },
  pressed: {
    opacity: 0.85,
  },
});
