export type CoachingUrgency = 'ADJUST' | 'HOLD' | 'CAPTURE_NOW';

export interface CoachingFeedback {
  readonly instruction: string;
  readonly urgency: CoachingUrgency;
  readonly confidenceScore: number;
  readonly issuedAtEpochMs: number;
}
