import { describe, expect, it, vi } from 'vitest';
import {
  CoachPoseSessionUseCase,
  CurateBurstUseCase,
  ManageCuratedShotUseCase,
} from '@application/index';
import { PoseGuideCatalog, type ShotCandidate } from '@domain/index';
import {
  ExpoFilePhotoLibraryAdapter,
  ExpoImageNormalizerAdapter,
  ExpoVoiceGuidanceAdapter,
  GeminiPhotoCuratorAdapter,
  GeminiPoseCoachAdapter,
} from '@infrastructure/index';

describe('PoseLens End-to-End Pipeline Integration', () => {
  it('runs live pose coaching from normalized frame through Gemini adapter to Spanish TTS', async () => {
    const imageNormalizer = new ExpoImageNormalizerAdapter({
      manipulate: vi.fn().mockResolvedValue({
        uri: 'file:///normalized.jpg',
        width: 576,
        height: 1024,
        base64: 'bm9ybWFsaXplZA==',
      }),
    });

    const speechDriver = {
      speak: vi.fn(),
      stop: vi.fn().mockResolvedValue(undefined),
    };
    const voiceAdapter = new ExpoVoiceGuidanceAdapter(speechDriver);

    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    instruction: 'Gira el mentón hacia la luz y sonríe.',
                    urgency: 'CAPTURE_NOW',
                    confidenceScore: 0.96,
                  }),
                },
              ],
            },
          },
        ],
      }),
    });

    const poseCoach = new GeminiPoseCoachAdapter({
      apiKey: 'integration-key',
      fetchFn: mockFetch as unknown as typeof fetch,
      nowFn: () => 1_700_000_000_000,
    });

    const coachUseCase = new CoachPoseSessionUseCase(poseCoach, voiceAdapter);
    const frame = await imageNormalizer.normalizeForAnalysis({
      uri: 'file:///raw-frame.jpg',
      width: 1080,
      height: 1920,
    });
    const activeGuide = PoseGuideCatalog.findById('selfie_high_three_quarter');

    const feedback = await coachUseCase.execute({
      frameBase64: frame.base64,
      mimeType: frame.mimeType,
      ...(activeGuide ? { activeGuide } : {}),
      speakInstruction: true,
    });

    expect(feedback.urgency).toBe('CAPTURE_NOW');
    expect(speechDriver.speak).toHaveBeenCalledWith(
      'Gira el mentón hacia la luz y sonríe.',
      expect.objectContaining({ language: 'es-ES' }),
    );
  });

  it('curates a burst, saves POST shots to gallery, and cleans up DELETE shots', async () => {
    const shots: ShotCandidate[] = [
      { id: 'toma-1', uri: 'file:///b/1.jpg', capturedAtEpochMs: 1000, width: 1080, height: 1920 },
      { id: 'toma-2', uri: 'file:///b/2.jpg', capturedAtEpochMs: 1200, width: 1080, height: 1920 },
      { id: 'toma-3', uri: 'file:///b/3.jpg', capturedAtEpochMs: 1400, width: 1080, height: 1920 },
    ];

    const imageNormalizer = new ExpoImageNormalizerAdapter({
      manipulate: vi.fn().mockResolvedValue({
        uri: 'file:///b/norm.jpg',
        width: 576,
        height: 1024,
        base64: 'ZmFrZS1pbWFnZQ==',
      }),
    });

    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify([
                    { shotId: 'toma-1', category: 'DELETE', score: 30, rationale: 'Ojos cerrados.' },
                    { shotId: 'toma-2', category: 'POST', score: 96, rationale: 'Nitidez y luz óptimas.' },
                    { shotId: 'toma-3', category: 'KEEP', score: 82, rationale: 'Buen respaldo.' },
                  ]),
                },
              ],
            },
          },
        ],
      }),
    });

    const curator = new GeminiPhotoCuratorAdapter({
      apiKey: 'integration-key',
      imageLoader: imageNormalizer,
      fetchFn: mockFetch as unknown as typeof fetch,
    });

    const fileDriver = { deleteAsync: vi.fn().mockResolvedValue(undefined) };
    const mediaDriver = {
      requestPermissionsAsync: vi.fn().mockResolvedValue({ granted: true }),
      saveToLibraryAsync: vi.fn().mockResolvedValue(undefined),
    };
    const photoLibrary = new ExpoFilePhotoLibraryAdapter(fileDriver, mediaDriver);

    const curateUseCase = new CurateBurstUseCase(curator);
    const manageShotUseCase = new ManageCuratedShotUseCase(photoLibrary);

    const summary = await curateUseCase.execute(shots);
    expect(summary.postShots.map((s) => s.shotId)).toEqual(['toma-2']);

    await manageShotUseCase.saveShot('file:///b/2.jpg');
    const deletedCount = await manageShotUseCase.discardAll(['file:///b/1.jpg']);

    expect(mediaDriver.saveToLibraryAsync).toHaveBeenCalledWith('file:///b/2.jpg');
    expect(deletedCount).toBe(1);
    expect(fileDriver.deleteAsync).toHaveBeenCalledWith('file:///b/1.jpg', { idempotent: true });
  });
});
