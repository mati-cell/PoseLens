import { describe, expect, it, vi } from 'vitest';
import { CoachPoseSessionUseCase } from '@application/useCases/CoachPoseSessionUseCase';
import { DomainError } from '@domain/errors/DomainError';
import type { CoachingFeedback } from '@domain/models/CoachingFeedback';
import type { PoseCoachPort } from '@domain/ports/PoseCoachPort';
import type { VoiceGuidancePort } from '@domain/ports/VoiceGuidancePort';

function createFeedback(instruction = 'Inclina el mentón levemente hacia abajo.'): CoachingFeedback {
  return {
    instruction,
    urgency: 'ADJUST',
    confidenceScore: 0.9,
    issuedAtEpochMs: 1_700_000_000_000,
  };
}

describe('CoachPoseSessionUseCase', () => {
  it('analyzes a frame and speaks the coaching instruction when voice is enabled', async () => {
    const feedback = createFeedback();
    const poseCoach: PoseCoachPort = {
      analyzeFrame: vi.fn().mockResolvedValue(feedback),
    };
    const voiceGuidance: VoiceGuidancePort = {
      speak: vi.fn().mockResolvedValue(undefined),
      stop: vi.fn().mockResolvedValue(undefined),
    };

    const useCase = new CoachPoseSessionUseCase(poseCoach, voiceGuidance);
    const result = await useCase.execute({
      frameBase64: 'ZmFrZS1qcGVnLWRhdGE=',
      mimeType: 'image/jpeg',
      speakInstruction: true,
    });

    expect(result).toEqual(feedback);
    expect(poseCoach.analyzeFrame).toHaveBeenCalledTimes(1);
    expect(voiceGuidance.speak).toHaveBeenCalledWith(feedback.instruction);
  });

  it('skips voice guidance when speakInstruction is false', async () => {
    const poseCoach: PoseCoachPort = {
      analyzeFrame: vi.fn().mockResolvedValue(createFeedback()),
    };
    const voiceGuidance: VoiceGuidancePort = {
      speak: vi.fn().mockResolvedValue(undefined),
      stop: vi.fn().mockResolvedValue(undefined),
    };

    const useCase = new CoachPoseSessionUseCase(poseCoach, voiceGuidance);
    await useCase.execute({
      frameBase64: 'ZmFrZS1qcGVnLWRhdGE=',
      mimeType: 'image/jpeg',
      speakInstruction: false,
    });

    expect(voiceGuidance.speak).not.toHaveBeenCalled();
  });

  it('avoids repeating the exact same spoken instruction consecutively', async () => {
    const sameInstruction = 'Mantén la postura actual.';
    const poseCoach: PoseCoachPort = {
      analyzeFrame: vi.fn().mockResolvedValue(createFeedback(sameInstruction)),
    };
    const voiceGuidance: VoiceGuidancePort = {
      speak: vi.fn().mockResolvedValue(undefined),
      stop: vi.fn().mockResolvedValue(undefined),
    };

    const useCase = new CoachPoseSessionUseCase(poseCoach, voiceGuidance);
    await useCase.execute({ frameBase64: 'YWJj', mimeType: 'image/jpeg', speakInstruction: true });
    await useCase.execute({ frameBase64: 'ZGVm', mimeType: 'image/jpeg', speakInstruction: true });

    expect(voiceGuidance.speak).toHaveBeenCalledTimes(1);
  });

  it('rejects empty frame payloads with DomainError', async () => {
    const poseCoach: PoseCoachPort = {
      analyzeFrame: vi.fn(),
    };
    const voiceGuidance: VoiceGuidancePort = {
      speak: vi.fn(),
      stop: vi.fn(),
    };

    const useCase = new CoachPoseSessionUseCase(poseCoach, voiceGuidance);

    await expect(
      useCase.execute({ frameBase64: '   ', mimeType: 'image/jpeg', speakInstruction: false }),
    ).rejects.toThrow(DomainError);
    expect(poseCoach.analyzeFrame).not.toHaveBeenCalled();
  });

  it('discards stale responses when a newer sequenced frame request was already issued', async () => {
    let resolveFirst!: (value: CoachingFeedback) => void;
    const firstPromise = new Promise<CoachingFeedback>((resolve) => {
      resolveFirst = resolve;
    });

    const poseCoach: PoseCoachPort = {
      analyzeFrame: vi
        .fn()
        .mockReturnValueOnce(firstPromise)
        .mockResolvedValueOnce(createFeedback('Centrate en el cuadro.')),
    };
    const voiceGuidance: VoiceGuidancePort = {
      speak: vi.fn().mockResolvedValue(undefined),
      stop: vi.fn().mockResolvedValue(undefined),
    };

    const useCase = new CoachPoseSessionUseCase(poseCoach, voiceGuidance);
    const pendingFirst = useCase.executeSequenced({
      frameBase64: 'Zmlyc3Q=',
      mimeType: 'image/jpeg',
      speakInstruction: false,
    });
    const secondResult = await useCase.executeSequenced({
      frameBase64: 'c2Vjb25k',
      mimeType: 'image/jpeg',
      speakInstruction: false,
    });

    resolveFirst(createFeedback('Instrucción tardía obsoleta.'));
    const firstResult = await pendingFirst;

    expect(secondResult?.instruction).toBe('Centrate en el cuadro.');
    expect(firstResult).toBeNull();
  });
});
