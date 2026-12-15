export type PoseCategory = 'PORTRAIT' | 'SOLO' | 'COUPLE' | 'SELFIE' | 'MIRROR' | 'SEATED';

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
  readonly framingHint: string;
  readonly landmarks: readonly PoseLandmark[];
  readonly connections?: readonly PoseConnection[];
}
