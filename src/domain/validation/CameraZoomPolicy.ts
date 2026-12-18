export interface CameraZoomPreset {
  readonly id: '1x' | '1.5x' | '2x';
  readonly label: string;
  readonly zoomValue: number;
}

export const CAMERA_ZOOM_PRESETS: readonly CameraZoomPreset[] = Object.freeze([
  { id: '1x', label: '1×', zoomValue: 0 },
  { id: '1.5x', label: '1.5×', zoomValue: 0.2 },
  { id: '2x', label: '2×', zoomValue: 0.4 },
]);

export const MIN_CAMERA_ZOOM = 0;
export const MAX_CAMERA_ZOOM = 1;

/**
 * Pure normalization rules for native camera zoom presets mapped into Expo's 0..1 range.
 */
export const CameraZoomPolicy = {
  clampZoomValue(value: number): number {
    if (!Number.isFinite(value)) {
      return MIN_CAMERA_ZOOM;
    }
    const clamped = Math.min(MAX_CAMERA_ZOOM, Math.max(MIN_CAMERA_ZOOM, value));
    return Math.round(clamped * 100) / 100;
  },
};
