import {
  CoachPoseSessionUseCase,
  CurateBurstUseCase,
  ManageCuratedShotUseCase,
} from '@application/index';
import {
  createExpoBrightnessDriver,
  ExpoSoftLightBrightnessAdapter,
} from '@infrastructure/camera/ExpoSoftLightBrightnessAdapter';
import { GeminiPhotoCuratorAdapter } from '@infrastructure/gemini/GeminiPhotoCuratorAdapter';
import { GeminiPoseCoachAdapter } from '@infrastructure/gemini/GeminiPoseCoachAdapter';
import {
  createExpoHapticsDriver,
  ExpoHapticsAdapter,
} from '@infrastructure/haptics/ExpoHapticsAdapter';
import {
  createExpoFileDeletionDriver,
  createExpoMediaLibraryDriver,
  ExpoFilePhotoLibraryAdapter,
} from '@infrastructure/media/ExpoFilePhotoLibraryAdapter';
import {
  createExpoImageManipulatorDriver,
  ExpoImageNormalizerAdapter,
} from '@infrastructure/media/ExpoImageNormalizerAdapter';
import {
  createExpoSpeechDriver,
  ExpoVoiceGuidanceAdapter,
} from '@infrastructure/voice/ExpoVoiceGuidanceAdapter';

export interface PoseLensContainer {
  readonly coachUseCase: CoachPoseSessionUseCase;
  readonly curateBurstUseCase: CurateBurstUseCase;
  readonly manageShotUseCase: ManageCuratedShotUseCase;
  readonly imageNormalizer: ExpoImageNormalizerAdapter;
  readonly brightnessAdapter: ExpoSoftLightBrightnessAdapter;
  readonly hapticsAdapter: ExpoHapticsAdapter;
}

export interface CreateContainerOptions {
  readonly geminiApiKey: string;
  readonly geminiModel?: string;
}

export function createPoseLensContainer(options: CreateContainerOptions): PoseLensContainer {
  const imageNormalizer = new ExpoImageNormalizerAdapter(createExpoImageManipulatorDriver());
  const voiceGuidance = new ExpoVoiceGuidanceAdapter(createExpoSpeechDriver());
  const brightnessAdapter = new ExpoSoftLightBrightnessAdapter(createExpoBrightnessDriver());
  const hapticsAdapter = new ExpoHapticsAdapter(createExpoHapticsDriver());
  const photoLibrary = new ExpoFilePhotoLibraryAdapter(
    createExpoFileDeletionDriver(),
    createExpoMediaLibraryDriver(),
  );

  const clientConfig =
    options.geminiModel === undefined
      ? { apiKey: options.geminiApiKey }
      : { apiKey: options.geminiApiKey, model: options.geminiModel };

  const poseCoach = new GeminiPoseCoachAdapter(clientConfig);
  const photoCurator = new GeminiPhotoCuratorAdapter({
    ...clientConfig,
    imageLoader: imageNormalizer,
  });

  return {
    coachUseCase: new CoachPoseSessionUseCase(poseCoach, voiceGuidance),
    curateBurstUseCase: new CurateBurstUseCase(photoCurator),
    manageShotUseCase: new ManageCuratedShotUseCase(photoLibrary),
    imageNormalizer,
    brightnessAdapter,
    hapticsAdapter,
  };
}
