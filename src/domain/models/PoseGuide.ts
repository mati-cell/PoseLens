export type PoseCategory = 'PORTRAIT' | 'SOLO' | 'COUPLE' | 'SELFIE' | 'MIRROR' | 'SEATED';

export type PoseSubjectGender = 'MALE' | 'FEMALE';

export type PoseOverlayKey =
  | 'portrait_classic'
  | 'selfie_angle'
  | 'seated_relaxed'
  | 'walking_editorial';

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
  readonly subjectGender: PoseSubjectGender | 'UNISEX';
  readonly overlayKey: PoseOverlayKey;
  readonly framingHint: string;
  readonly landmarks: readonly PoseLandmark[];
  readonly connections?: readonly PoseConnection[];
}
