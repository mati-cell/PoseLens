export type StudioCaptureMode = 'FREE_CAMERA' | 'POSE_GUIDE';

export type FramingZoneKind = 'TARGET_GUIDE' | 'SUBJECT_ESTIMATE';

export interface FrameBoundingBox {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface FramingGuideZone {
  readonly kind: FramingZoneKind;
  readonly box: FrameBoundingBox;
  readonly label?: string;
}
