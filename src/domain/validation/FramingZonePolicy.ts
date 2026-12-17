import { DomainError } from '@domain/errors/DomainError';
import type { FrameBoundingBox, FramingGuideZone } from '@domain/models/FramingGuideZone';

export const DEFAULT_FREE_CAMERA_TARGET_ZONE: FramingGuideZone = Object.freeze({
  kind: 'TARGET_GUIDE',
  box: Object.freeze({
    x: 0.18,
    y: 0.16,
    width: 0.64,
    height: 0.68,
  }),
  label: 'Zona de encuadre',
});

function clampUnit(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export const FramingZonePolicy = {
  normalizeBox(raw: FrameBoundingBox): FrameBoundingBox {
    const values = [raw.x, raw.y, raw.width, raw.height];
    if (values.some((v) => !Number.isFinite(v))) {
      throw new DomainError(
        'INVALID_FRAMING_BOX',
        'Framing bounding box coordinates must be finite numbers.',
      );
    }

    if (raw.width <= 0 || raw.height <= 0) {
      throw new DomainError(
        'INVALID_FRAMING_BOX',
        `Framing bounding box dimensions must be positive (received ${raw.width}x${raw.height}).`,
      );
    }

    const x = clampUnit(raw.x);
    const y = clampUnit(raw.y);
    const maxWidth = Math.max(0.01, 1 - x);
    const maxHeight = Math.max(0.01, 1 - y);

    return Object.freeze({
      x,
      y,
      width: Math.min(raw.width, maxWidth),
      height: Math.min(raw.height, maxHeight),
    });
  },
};
