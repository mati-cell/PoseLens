export const MIN_TOUCH_TARGET_DP = 44;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 6,
  md: 10,
  lg: 14,
  pill: 999,
} as const;

export const typography = {
  title: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '600' as const,
    letterSpacing: -0.3,
  },
  section: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600' as const,
    letterSpacing: -0.1,
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400' as const,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500' as const,
  },
  monoMetric: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600' as const,
    fontVariant: ['tabular-nums'] as ('tabular-nums')[],
  },
} as const;

export const colors = {
  background: '#08090C',
  surface: '#141821',
  surfaceElevated: '#1D2330',
  borderSubtle: '#2A3142',
  floatingPillBg: 'rgba(15, 15, 18, 0.62)',
  floatingPillStrongBg: 'rgba(15, 15, 18, 0.80)',
  floatingPillBorder: 'rgba(255, 255, 255, 0.14)',
  floatingPillActiveBg: 'rgba(245, 166, 35, 0.18)',
  floatingPillActiveBorder: 'rgba(245, 166, 35, 0.65)',
  textPrimary: '#F4F6FA',
  textSecondary: '#A8B1C2',
  textOnAccent: '#0B0D12',
  accent: '#F5A623',
  success: '#2EC4B6',
  warning: '#F5A623',
  danger: '#E63946',
} as const;
