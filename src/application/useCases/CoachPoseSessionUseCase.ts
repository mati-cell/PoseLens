import { DomainError } from '@domain/errors/DomainError';
import type { CoachingFeedback } from '@domain/models/CoachingFeedback';
import type { PoseGuide } from '@domain/models/PoseGuide';
import type { PoseCoachPort } from '@domain/ports/PoseCoachPort';
import type { VoiceGuidancePort } from '@domain/ports/VoiceGuidancePort';
import { CoachingFrameSequencer } from '@domain/validation/CoachingFrameSequencer';
import { CoachingInstructionPolicy } from '@domain/validation/CoachingInstructionPolicy';

export interface CoachPoseSessionInput {
  readonly frameBase64: string;
  readonly mimeType: 'image/jpeg' | 'image/png';
  readonly activeGuide?: PoseGuide;
  readonly speakInstruction: boolean;
}

export class CoachPoseSessionUseCase {
  private lastSpokenInstruction: string | null = null;
  private readonly sequencer = new CoachingFrameSequencer();

  constructor(
    private readonly poseCoach: PoseCoachPort,
    private readonly voiceGuidance: VoiceGuidancePort,
  ) {}

  async execute(input: CoachPoseSessionInput): Promise<CoachingFeedback> {
    const rawFeedback = await this.analyze(input);
    const formatted: CoachingFeedback = {
      ...rawFeedback,
      instruction: CoachingInstructionPolicy.formatHudInstruction(rawFeedback.instruction),
    };

    if (input.speakInstruction && formatted.instruction !== this.lastSpokenInstruction) {
      this.lastSpokenInstruction = formatted.instruction;
      await this.voiceGuidance.speak(formatted.instruction);
    }

    return formatted;
  }

  async executeSequenced(input: CoachPoseSessionInput): Promise<CoachingFeedback | null> {
    const requestSeq = this.sequencer.nextRequestSeq();
    const rawFeedback = await this.analyze(input);
    const formatted: CoachingFeedback = {
      ...rawFeedback,
      instruction: CoachingInstructionPolicy.formatHudInstruction(rawFeedback.instruction),
    };

    const freshFeedback = this.sequencer.acceptIfFresh(requestSeq, formatted);
    if (!freshFeedback) {
      return null;
    }

    if (input.speakInstruction && freshFeedback.instruction !== this.lastSpokenInstruction) {
      this.lastSpokenInstruction = freshFeedback.instruction;
      await this.voiceGuidance.speak(freshFeedback.instruction);
    }

    return freshFeedback;
  }

  resetSession(): void {
    this.lastSpokenInstruction = null;
    this.sequencer.reset();
  }

  resetVoiceHistory(): void {
    this.lastSpokenInstruction = null;
  }

  private async analyze(input: CoachPoseSessionInput): Promise<CoachingFeedback> {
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

    return this.poseCoach.analyzeFrame(analysisInput);
  }
}
