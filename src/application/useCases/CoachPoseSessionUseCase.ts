import { DomainError } from '@domain/errors/DomainError';
import type { CoachingFeedback } from '@domain/models/CoachingFeedback';
import type { PoseGuide } from '@domain/models/PoseGuide';
import type { PoseCoachPort } from '@domain/ports/PoseCoachPort';
import type { VoiceGuidancePort } from '@domain/ports/VoiceGuidancePort';

export interface CoachPoseSessionInput {
  readonly frameBase64: string;
  readonly mimeType: 'image/jpeg' | 'image/png';
  readonly activeGuide?: PoseGuide;
  readonly speakInstruction: boolean;
}

export class CoachPoseSessionUseCase {
  private lastSpokenInstruction: string | null = null;

  constructor(
    private readonly poseCoach: PoseCoachPort,
    private readonly voiceGuidance: VoiceGuidancePort,
  ) {}

  async execute(input: CoachPoseSessionInput): Promise<CoachingFeedback> {
    if (input.frameBase64.trim().length === 0) {
      throw new DomainError('EMPTY_FRAME', 'Cannot analyze an empty camera frame.');
    }

    const analysisInput =
      input.activeGuide === undefined
        ? {
            frameBase64: input.frameBase64,
            mimeType: input.mimeType,
          }
        : {
            frameBase64: input.frameBase64,
            mimeType: input.mimeType,
            activeGuide: input.activeGuide,
          };

    const feedback = await this.poseCoach.analyzeFrame(analysisInput);

    if (input.speakInstruction && feedback.instruction !== this.lastSpokenInstruction) {
      this.lastSpokenInstruction = feedback.instruction;
      await this.voiceGuidance.speak(feedback.instruction);
    }

    return feedback;
  }

  resetVoiceHistory(): void {
    this.lastSpokenInstruction = null;
  }
}
