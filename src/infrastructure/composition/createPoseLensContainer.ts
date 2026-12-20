import {
  CoachPoseSessionUseCase,
  CurateBurstUseCase,
  ManageCuratedShotUseCase,
  ManageSessionHistoryUseCase,
  ManageStudioPreferencesUseCase,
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
  createExpoAccelerometerDriver,
  ExpoAccelerometerAdapter,
} from '@infrastructure/sensors/ExpoAccelerometerAdapter';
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
  createExpoPreferencesStorageDriver,
  ExpoPreferencesAdapter,
} from '@infrastructure/storage/ExpoPreferencesAdapter';
import {
  createExpoSessionHistoryStorageDriver,
  ExpoSessionHistoryAdapter,
} from '@infrastructure/storage/ExpoSessionHistoryAdapter';
import {
  createExpoSpeechDriver,
  ExpoVoiceGuidanceAdapter,
} from '@infrastructure/voice/ExpoVoiceGuidanceAdapter';

export interface PoseLensContainer {
  readonly coachUseCase: CoachPoseSessionUseCase;
  readonly curateBurstUseCase: CurateBurstUseCase;
  readonly manageShotUseCase: ManageCuratedShotUseCase;
  readonly preferencesUseCase: ManageStudioPreferencesUseCase;
  readonly sessionHistoryUseCase: ManageSessionHistoryUseCase;
  readonly imageNormalizer: ExpoImageNormalizerAdapter;
  readonly brightnessAdapter: ExpoSoftLightBrightnessAdapter;
  readonly hapticsAdapter: ExpoHapticsAdapter;
  readonly horizonSensorAdapter: ExpoAccelerometerAdapter;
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
  const horizonSensorAdapter = new ExpoAccelerometerAdapter(createExpoAccelerometerDriver());
  const photoLibrary = new ExpoFilePhotoLibraryAdapter(
    createExpoFileDeletionDriver(),
    createExpoMediaLibraryDriver(),
  );
  const preferencesAdapter = new ExpoPreferencesAdapter(createExpoPreferencesStorageDriver());
  const sessionHistoryAdapter = new ExpoSessionHistoryAdapter(
    createExpoSessionHistoryStorageDriver(),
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
    preferencesUseCase: new ManageStudioPreferencesUseCase(preferencesAdapter),
    sessionHistoryUseCase: new ManageSessionHistoryUseCase(sessionHistoryAdapter),
    imageNormalizer,
    brightnessAdapter,
    hapticsAdapter,
    horizonSensorAdapter,
  };
}
