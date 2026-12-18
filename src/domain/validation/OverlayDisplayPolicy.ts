export const OVERLAY_OPACITY_PRESETS = [0.2, 0.45, 0.7] as const;

export const MIN_OVERLAY_OPACITY = 0.1;
export const MAX_OVERLAY_OPACITY = 0.9;
export const DEFAULT_OVERLAY_OPACITY = 0.45;

export const OverlayDisplayPolicy = {
  clampOpacity(value: number): number {
    if (!Number.isFinite(value)) {
      return DEFAULT_OVERLAY_OPACITY;
    }
    const clamped = Math.min(MAX_OVERLAY_OPACITY, Math.max(MIN_OVERLAY_OPACITY, value));
    return Math.round(clamped * 100) / 100;
  },

  nextOpacityPreset(current: number): number {
    const normalized = OverlayDisplayPolicy.clampOpacity(current);
    const idx = OVERLAY_OPACITY_PRESETS.findIndex((preset) => Math.abs(preset - normalized) < 0.05);
    const nextIndex = idx === -1 ? 1 : (idx + 1) % OVERLAY_OPACITY_PRESETS.length;
    return OVERLAY_OPACITY_PRESETS[nextIndex] ?? DEFAULT_OVERLAY_OPACITY;
  },

  toggleMirror(current: boolean): boolean {
    return !current;
  },
};
