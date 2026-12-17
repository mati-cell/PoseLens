import type { FramingGuideZone } from '@domain/models/FramingGuideZone';

export type CoachingUrgency = 'ADJUST' | 'HOLD' | 'CAPTURE_NOW';

export interface CameraAdjustmentSuggestion {
  readonly recommendedZoom?: number;
  readonly recommendedSoftLight?: boolean;
  readonly recommendedSoftLightIntensity?: number;
  readonly lightingNote: string;
}

export interface CoachingFeedback {
  readonly instruction: string;
  readonly urgency: CoachingUrgency;
  readonly confidenceScore: number;
  readonly issuedAtEpochMs: number;
  readonly framingZone?: FramingGuideZone;
  readonly cameraAdjustment?: CameraAdjustmentSuggestion;
}
