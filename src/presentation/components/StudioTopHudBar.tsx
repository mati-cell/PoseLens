import React from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  type IntervalometerConfig,
  IntervalometerPolicy,
} from '@domain/index';
import {
  GridMarkIcon,
  SlidersIcon,
  SoftLightIcon,
  SparkleCoachIcon,
  TimerIcon,
} from '@presentation/components/StudioIcons';
import {
  colors,
  MIN_TOUCH_TARGET_DP,
  radii,
  spacing,
  typography,
} from '@presentation/theme/tokens';

export interface StudioTopHudBarProps {
  readonly visible: boolean;
  readonly opacity: Animated.Value;
  readonly timerConfig: IntervalometerConfig;
  readonly showCompositionGrid: boolean;
  readonly softLightEnabled: boolean;
  readonly liveCoachActive: boolean;
  readonly toolsOpen: boolean;
  readonly timerSettingsOpen: boolean;
  readonly onOpenTimerSettings: () => void;
  readonly onToggleGrid: () => void;
  readonly onToggleSoftLight: () => void;
  readonly onToggleLiveCoach: () => void;
  readonly onOpenTools: () => void;
}

export function StudioTopHudBar({
  visible,
  opacity,
  timerConfig,
  showCompositionGrid,
  softLightEnabled,
  liveCoachActive,
  toolsOpen,
  timerSettingsOpen,
  onOpenTimerSettings,
  onToggleGrid,
  onToggleSoftLight,
  onToggleLiveCoach,
  onOpenTools,
}: StudioTopHudBarProps): React.JSX.Element {
  const timerBadge = IntervalometerPolicy.formatTopBadgeLabel(timerConfig);
  const timerArmed = timerBadge !== null;

  return (
    <Animated.View
      pointerEvents={visible ? 'auto' : 'none'}
      style={[styles.bar, { opacity }]}
    >
      <Text style={styles.brandTitle} numberOfLines={1}>
        PoseLens
      </Text>

      <View style={styles.capsule}>
        <Pressable
          onPress={onOpenTimerSettings}
          accessibilityRole="button"
          accessibilityState={{ expanded: timerSettingsOpen }}
          accessibilityLabel={
            timerArmed
              ? `Configurar temporizador e intervalómetro (${IntervalometerPolicy.formatConfigSummary(timerConfig)})`
              : 'Configurar temporizador e intervalómetro'
          }
          style={({ pressed }) => [
            styles.capsuleItem,
            timerBadge !== null && styles.capsuleItemWide,
            (timerArmed || timerSettingsOpen) && styles.capsuleItemActive,
            pressed && styles.pressed,
          ]}
        >
          <TimerIcon
            size={17}
            color={timerArmed || timerSettingsOpen ? colors.accent : colors.textPrimary}
          />
          {timerBadge ? <Text style={styles.timerValue}>{timerBadge}</Text> : null}
        </Pressable>

        <Pressable
          onPress={onToggleGrid}
          accessibilityRole="switch"
          accessibilityState={{ checked: showCompositionGrid }}
          accessibilityLabel="Alternar cuadrícula de tercios 3×3"
          style={({ pressed }) => [
            styles.capsuleItem,
            showCompositionGrid && styles.capsuleItemActive,
            pressed && styles.pressed,
          ]}
        >
          <GridMarkIcon
            size={16}
            color={showCompositionGrid ? colors.accent : colors.textPrimary}
          />
        </Pressable>

        <Pressable
          onPress={onToggleSoftLight}
          accessibilityRole="switch"
          accessibilityState={{ checked: softLightEnabled }}
          accessibilityLabel="Alternar Luz suave en pantalla"
          style={({ pressed }) => [
            styles.capsuleItem,
            softLightEnabled && styles.capsuleItemActive,
            pressed && styles.pressed,
          ]}
        >
          <SoftLightIcon
            size={17}
            color={softLightEnabled ? colors.accent : colors.textPrimary}
          />
        </Pressable>

        <Pressable
          onPress={onToggleLiveCoach}
          accessibilityRole="switch"
          accessibilityState={{ checked: liveCoachActive }}
          accessibilityLabel="Alternar Coach IA en vivo"
          style={({ pressed }) => [
            styles.capsuleItem,
            liveCoachActive && styles.capsuleItemActive,
            pressed && styles.pressed,
          ]}
        >
          <SparkleCoachIcon
            size={16}
            color={liveCoachActive ? colors.accent : colors.textPrimary}
          />
        </Pressable>
      </View>

      <Pressable
        onPress={onOpenTools}
        accessibilityRole="button"
        accessibilityState={{ expanded: toolsOpen }}
        accessibilityLabel="Abrir herramientas de estudio, clave IA, historial y guía"
        style={({ pressed }) => [
          styles.toolsBtn,
          toolsOpen && styles.toolsBtnActive,
          pressed && styles.pressed,
        ]}
      >
        <SlidersIcon size={17} color={toolsOpen ? colors.accent : colors.textPrimary} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    minHeight: 50,
    gap: spacing.xs,
  },
  brandTitle: {
    ...typography.section,
    fontSize: 15,
    color: colors.textPrimary,
    letterSpacing: -0.3,
    flexShrink: 1,
  },
  capsule: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.floatingPillBg,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    borderRadius: radii.pill,
    padding: 2,
    gap: 1,
  },
  capsuleItem: {
    minWidth: MIN_TOUCH_TARGET_DP,
    minHeight: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  capsuleItemWide: {
    paddingHorizontal: spacing.sm,
  },
  capsuleItemActive: {
    backgroundColor: colors.floatingPillActiveBg,
  },
  timerValue: {
    ...typography.monoMetric,
    fontSize: 11,
    color: colors.accent,
  },
  toolsBtn: {
    width: MIN_TOUCH_TARGET_DP,
    height: MIN_TOUCH_TARGET_DP,
    borderRadius: radii.pill,
    backgroundColor: colors.floatingPillBg,
    borderWidth: 1,
    borderColor: colors.floatingPillBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolsBtnActive: {
    borderColor: colors.floatingPillActiveBorder,
    backgroundColor: colors.floatingPillActiveBg,
  },
  pressed: {
    opacity: 0.78,
  },
});
