export type PoseCategory = 'PORTRAIT' | 'SOLO' | 'COUPLE' | 'SELFIE' | 'MIRROR' | 'SEATED';

export type PoseOverlayKey =
  | 'portrait_classic'
  | 'selfie_angle'
  | 'seated_relaxed'
  | 'mirror_classic'
  | 'walking_editorial'
  | 'couple_close';

export interface PoseLandmark {
  readonly x: number;
  readonly y: number;
  readonly label: string;
}

export type PoseConnection = readonly [fromLabel: string, toLabel: string];

export interface PoseGuide {
  readonly id: string;
  readonly title: string;
  readonly category: PoseCategory;
  readonly overlayKey: PoseOverlayKey;
  readonly framingHint: string;
  readonly landmarks: readonly PoseLandmark[];
  readonly connections?: readonly PoseConnection[];
}
