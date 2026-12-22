export type CameraFlashMode = 'off' | 'on' | 'auto';
export type CameraLensFacing = 'front' | 'back';

export const CAMERA_FLASH_MODES: readonly CameraFlashMode[] = Object.freeze(['off', 'auto', 'on']);
export const DEFAULT_CAMERA_FLASH_MODE: CameraFlashMode = 'off';

const FLASH_LABELS: Record<CameraFlashMode, string> = {
  off: 'Off',
  auto: 'Auto',
  on: 'On',
};

const FLASH_STATUS_DESCRIPTION: Record<CameraFlashMode, string> = {
  off: 'desactivado',
  auto: 'automático',
  on: 'activado',
};

export const CameraFlashPolicy = {
  nextMode(current: CameraFlashMode): CameraFlashMode {
    const idx = CAMERA_FLASH_MODES.indexOf(current);
    if (idx < 0) {
      return DEFAULT_CAMERA_FLASH_MODE;
    }
    return CAMERA_FLASH_MODES[(idx + 1) % CAMERA_FLASH_MODES.length] ?? DEFAULT_CAMERA_FLASH_MODE;
  },

  sanitize(value: unknown): CameraFlashMode {
    if (value === 'on' || value === 'auto' || value === 'off') {
      return value;
    }
    return DEFAULT_CAMERA_FLASH_MODE;
  },

  isSupportedForFacing(facing: CameraLensFacing): boolean {
    return facing === 'back';
  },

  resolveEffectiveFlash(mode: CameraFlashMode, facing: CameraLensFacing): CameraFlashMode {
    if (!this.isSupportedForFacing(facing)) {
      return 'off';
    }
    return this.sanitize(mode);
  },

  getLabel(mode: CameraFlashMode, facing: CameraLensFacing): string {
    if (!this.isSupportedForFacing(facing)) {
      return 'Off';
    }
    return FLASH_LABELS[this.sanitize(mode)];
  },

  getAccessibilityLabel(mode: CameraFlashMode, facing: CameraLensFacing): string {
    if (!this.isSupportedForFacing(facing)) {
      return 'Flash hardware disponible solo en cámara trasera; en frontal usá Luz suave';
    }
    const status = FLASH_STATUS_DESCRIPTION[this.sanitize(mode)];
    return `Flash trasero ${status}. Tocar para cambiar modo`;
  },
} as const;
