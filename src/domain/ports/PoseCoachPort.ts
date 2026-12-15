import type { CoachingFeedback } from '@domain/models/CoachingFeedback';
import type { PoseGuide } from '@domain/models/PoseGuide';

export interface AnalyzeFrameInput {
  readonly frameBase64: string;
  readonly mimeType: 'image/jpeg' | 'image/png';
  readonly activeGuide?: PoseGuide;
}

export interface PoseCoachPort {
  analyzeFrame(input: AnalyzeFrameInput): Promise<CoachingFeedback>;
}
