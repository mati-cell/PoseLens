import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { CurateBurstSummary } from '@application/index';
import {
  type CuratedShotCategory,
  type CuratedShotResult,
  CurationStats,
  type ShotCandidate,
  ShotComparisonPolicy,
} from '@domain/index';
import { ShotComparisonCard } from '@presentation/components/ShotComparisonCard';
import {
  colors,
  MIN_TOUCH_TARGET_DP,
  radii,
  spacing,
  typography,
} from '@presentation/theme/tokens';

export type CurationFilter = 'ALL' | CuratedShotCategory;

export interface BurstCurationSheetProps {
  readonly summary: CurateBurstSummary | null;
  readonly shotsById?: Readonly<Record<string, ShotCandidate>>;
  readonly savedShotIds?: ReadonlySet<string>;
  readonly isCurating: boolean;
  readonly errorMessage: string | null;
  readonly onRetry?: () => void;
  readonly onSaveShot?: (shotId: string, uri: string) => void;
  readonly onDiscardShot?: (shotId: string, uri: string) => void;
  readonly onCleanDeletedShots?: () => void;
}

const CATEGORY_LABELS: Record<CuratedShotCategory, string> = {
  POST: 'Publicar',
  KEEP: 'Conservar',
  DELETE: 'Descartar',
};

const FILTER_TABS: readonly { readonly id: CurationFilter; readonly label: string }[] = [
  { id: 'ALL', label: 'Todas' },
  { id: 'POST', label: 'Publicar' },
  { id: 'KEEP', label: 'Conservar' },
  { id: 'DELETE', label: 'Descartar' },
];

function resolveCategoryColor(category: CuratedShotCategory): string {
  if (category === 'POST') {
    return colors.accent;
  }
  if (category === 'KEEP') {
    return colors.success;
  }
  return colors.danger;
}

interface CuratedShotRowProps {
  readonly item: CuratedShotResult;
  readonly candidate: ShotCandidate | undefined;
  readonly isSaved: boolean;
  readonly onSaveShot: ((shotId: string, uri: string) => void) | undefined;
  readonly onDiscardShot: ((shotId: string, uri: string) => void) | undefined;
}

function CuratedShotRow({
  item,
  candidate,
  isSaved,
  onSaveShot,
  onDiscardShot,
}: CuratedShotRowProps): React.JSX.Element {
  const badgeColor = resolveCategoryColor(item.category);

  return (
    <View style={styles.card}>
      <View style={styles.cardBody}>
        {candidate ? (
          <Image
            source={{ uri: candidate.uri }}
            style={styles.thumbnail}
            accessibilityLabel={`Vista previa de ${item.shotId}`}
          />
        ) : null}

        <View style={styles.cardDetails}>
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

          <View style={styles.rowActions}>
            {candidate && onSaveShot && item.category !== 'DELETE' ? (
              <Pressable
                onPress={() => onSaveShot(item.shotId, candidate.uri)}
                disabled={isSaved}
                accessibilityRole="button"
                accessibilityLabel={`Guardar ${item.shotId} en galería`}
                style={({ pressed }) => [
                  styles.saveButton,
                  isSaved && styles.saveButtonDone,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.saveButtonText, isSaved && styles.saveButtonTextDone]}>
                  {isSaved ? 'Guardada' : 'Guardar'}
                </Text>
              </Pressable>
            ) : null}

            {candidate && onDiscardShot ? (
              <Pressable
                onPress={() => onDiscardShot(item.shotId, candidate.uri)}
                accessibilityRole="button"
                accessibilityLabel={`Eliminar ${item.shotId}`}
                style={({ pressed }) => [styles.discardButton, pressed && styles.pressed]}
              >
                <Text style={styles.discardButtonText}>Eliminar toma</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>
    </View>
  );
}

export function BurstCurationSheet({
  summary,
  shotsById,
  savedShotIds,
  isCurating,
  errorMessage,
  onRetry,
  onSaveShot,
  onDiscardShot,
  onCleanDeletedShots,
}: BurstCurationSheetProps): React.JSX.Element {
  const [filter, setFilter] = useState<CurationFilter>('ALL');
  const [showComparison, setShowComparison] = useState(true);

  const stats = useMemo(
    () => (summary ? CurationStats.summarize(summary.results) : null),
    [summary],
  );

  const comparisonPair = useMemo(
    () => (summary ? ShotComparisonPolicy.selectTopPair(summary.results) : null),
    [summary],
  );

  const filteredResults = useMemo(() => {
    if (!summary) {
      return [];
    }
    if (filter === 'ALL') {
      return summary.results;
    }
    return summary.results.filter((item) => item.category === filter);
  }, [filter, summary]);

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
          {stats ? `Prom. ${stats.averageScore}/100 · ` : ''}
          {summary.postShots.length} publicar · {summary.keepShots.length} conservar ·{' '}
          {summary.deleteShots.length} descartar
        </Text>
      </View>

      {comparisonPair ? (
        <View style={styles.comparisonBlock}>
          <Pressable
            onPress={() => setShowComparison((prev) => !prev)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.compareToggle, pressed && styles.pressed]}
          >
            <Text style={styles.compareToggleText}>
              {showComparison ? 'Ocultar comparativa' : 'Comparar mejores tomas'}
            </Text>
          </Pressable>

          {showComparison ? (
            <ShotComparisonCard
              pair={comparisonPair}
              shotsById={shotsById}
              savedShotIds={savedShotIds}
              onSaveShot={onSaveShot}
            />
          ) : null}
        </View>
      ) : null}

      {summary.deleteShots.length > 0 && onCleanDeletedShots ? (
        <Pressable
          onPress={onCleanDeletedShots}
          accessibilityRole="button"
          style={({ pressed }) => [styles.cleanAllButton, pressed && styles.pressed]}
        >
          <Text style={styles.cleanAllText}>
            Limpiar descartadas ({summary.deleteShots.length})
          </Text>
        </Pressable>
      ) : null}

      <View style={styles.filterRow}>
        {FILTER_TABS.map((tab) => {
          const selected = filter === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => setFilter(tab.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              style={({ pressed }) => [
                styles.filterTab,
                selected && styles.filterTabActive,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.filterTabText, selected && styles.filterTabTextActive]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {filteredResults.length === 0 ? (
        <View style={styles.stateBox}>
          <Text style={styles.stateText}>No hay tomas en esta categoría.</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {filteredResults.map((item) => (
            <CuratedShotRow
              key={item.shotId}
              item={item}
              candidate={shotsById?.[item.shotId]}
              isSaved={savedShotIds?.has(item.shotId) ?? false}
              onSaveShot={onSaveShot}
              onDiscardShot={onDiscardShot}
            />
          ))}
        </ScrollView>
      )}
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
  filterRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  filterTab: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterTabActive: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceElevated,
  },
  filterTabText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  filterTabTextActive: {
    color: colors.accent,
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
  },
  cardBody: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  thumbnail: {
    width: 72,
    height: 96,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceElevated,
  },
  cardDetails: {
    flex: 1,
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
  rowActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  saveButton: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.success,
    justifyContent: 'center',
  },
  saveButtonDone: {
    backgroundColor: colors.success,
  },
  saveButtonText: {
    ...typography.caption,
    color: colors.success,
  },
  saveButtonTextDone: {
    color: colors.textOnAccent,
  },
  comparisonBlock: {
    gap: spacing.sm,
  },
  compareToggle: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compareToggleText: {
    ...typography.caption,
    color: colors.accent,
  },
  cleanAllButton: {
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.danger,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cleanAllText: {
    ...typography.caption,
    color: colors.danger,
  },
  discardButton: {
    alignSelf: 'flex-start',
    minHeight: MIN_TOUCH_TARGET_DP,
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.danger,
    justifyContent: 'center',
  },
  discardButtonText: {
    ...typography.caption,
    color: colors.danger,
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
