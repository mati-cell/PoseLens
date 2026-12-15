import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { CuratedShotResult, ShotCandidate, ShotComparisonPair } from '@domain/index';
import {
  colors,
  MIN_TOUCH_TARGET_DP,
  radii,
  spacing,
  typography,
} from '@presentation/theme/tokens';

export interface ShotComparisonCardProps {
  readonly pair: ShotComparisonPair;
  readonly shotsById?: Readonly<Record<string, ShotCandidate>> | undefined;
  readonly savedShotIds?: ReadonlySet<string> | undefined;
  readonly onSaveShot?: ((shotId: string, uri: string) => void) | undefined;
}

interface ComparisonColumnProps {
  readonly result: CuratedShotResult;
  readonly candidate: ShotCandidate | undefined;
  readonly isWinner: boolean;
  readonly deltaLabel: string | null;
  readonly isSaved: boolean;
  readonly onSaveShot: ((shotId: string, uri: string) => void) | undefined;
}

function ComparisonColumn({
  result,
  candidate,
  isWinner,
  deltaLabel,
  isSaved,
  onSaveShot,
}: ComparisonColumnProps): React.JSX.Element {
  return (
    <View style={[styles.column, isWinner && styles.winnerColumn]}>
      {candidate ? (
        <Image
          source={{ uri: candidate.uri }}
          style={styles.preview}
          accessibilityLabel={`Comparativa ${result.shotId}`}
        />
      ) : null}

      <View style={styles.metaRow}>
        <Text style={[styles.roleLabel, isWinner && styles.winnerRoleLabel]}>
          {isWinner ? 'Mejor opción' : 'Alternativa'}
        </Text>
        <Text style={styles.score}>{result.score}/100</Text>
      </View>

      {deltaLabel ? <Text style={styles.deltaText}>{deltaLabel}</Text> : null}

      <Text style={styles.shotId}>{result.shotId}</Text>
      <Text style={styles.rationale} numberOfLines={3}>
        {result.rationale}
      </Text>

      {candidate && onSaveShot ? (
        <Pressable
          onPress={() => onSaveShot(result.shotId, candidate.uri)}
          disabled={isSaved}
          accessibilityRole="button"
          accessibilityLabel={`Guardar ${result.shotId}`}
          style={({ pressed }) => [
            styles.saveBtn,
            isSaved && styles.saveBtnDone,
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.saveBtnText, isSaved && styles.saveBtnTextDone]}>
            {isSaved ? 'Guardada' : 'Elegir y guardar'}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function ShotComparisonCard({
  pair,
  shotsById,
  savedShotIds,
  onSaveShot,
}: ShotComparisonCardProps): React.JSX.Element {
  const deltaLabel = pair.scoreDelta > 0 ? `+${pair.scoreDelta} pts` : 'Empate técnico';

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Comparativa lado a lado</Text>
      <View style={styles.columns}>
        <ComparisonColumn
          result={pair.primary}
          candidate={shotsById?.[pair.primary.shotId]}
          isWinner
          deltaLabel={deltaLabel}
          isSaved={savedShotIds?.has(pair.primary.shotId) ?? false}
          onSaveShot={onSaveShot}
        />
        <ComparisonColumn
          result={pair.secondary}
          candidate={shotsById?.[pair.secondary.shotId]}
          isWinner={false}
          deltaLabel={null}
          isSaved={savedShotIds?.has(pair.secondary.shotId) ?? false}
          onSaveShot={onSaveShot}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  title: {
    ...typography.section,
    color: colors.textPrimary,
  },
  columns: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  column: {
    flex: 1,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.sm,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  winnerColumn: {
    borderColor: colors.accent,
  },
  preview: {
    width: '100%',
    height: 132,
    borderRadius: radii.sm,
    backgroundColor: colors.background,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roleLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  winnerRoleLabel: {
    color: colors.accent,
  },
  score: {
    ...typography.monoMetric,
    color: colors.textPrimary,
  },
  deltaText: {
    ...typography.caption,
    color: colors.success,
  },
  shotId: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  rationale: {
    ...typography.body,
    color: colors.textPrimary,
    fontSize: 12,
    lineHeight: 16,
  },
  saveBtn: {
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  saveBtnDone: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  saveBtnText: {
    ...typography.caption,
    color: colors.accent,
  },
  saveBtnTextDone: {
    color: colors.textOnAccent,
  },
  pressed: {
    opacity: 0.85,
  },
});
