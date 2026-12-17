import type * as ImageManipulatorModule from 'expo-image-manipulator';
import {
  DEFAULT_JPEG_QUALITY,
  DEFAULT_MAX_IMAGE_EDGE_PX,
  ImagePayloadPolicy,
} from '@domain/index';
import { InfrastructureError } from '@infrastructure/errors/InfrastructureError';
import type { ShotImageLoader } from '@infrastructure/gemini/GeminiPhotoCuratorAdapter';

export interface ManipulatedImageResult {
  readonly uri: string;
  readonly width: number;
  readonly height: number;
  readonly base64?: string;
}

export interface ImageManipulatorDriver {
  manipulate(
    uri: string,
    actions: readonly { readonly resize: { readonly width: number; readonly height: number } }[],
    options: { readonly compress: number; readonly format: 'jpeg' | 'png'; readonly base64: boolean },
  ): Promise<ManipulatedImageResult>;
}

export interface NormalizeImageInput {
  readonly uri: string;
  readonly width: number;
  readonly height: number;
  readonly maxEdgePx?: number;
  readonly compress?: number;
}

export interface NormalizedImagePayload {
  readonly base64: string;
  readonly mimeType: 'image/jpeg';
}

export class ExpoImageNormalizerAdapter implements ShotImageLoader {
  constructor(private readonly driver: ImageManipulatorDriver) {}

  async normalizeForAnalysis(input: NormalizeImageInput): Promise<NormalizedImagePayload> {
    const target = ImagePayloadPolicy.computeTargetDimensions(
      input.width,
      input.height,
      input.maxEdgePx ?? DEFAULT_MAX_IMAGE_EDGE_PX,
    );
    const actions = target.needsResize
      ? [{ resize: { width: target.width, height: target.height } }]
      : [];

    const result = await this.driver.manipulate(input.uri, actions, {
      compress: input.compress ?? DEFAULT_JPEG_QUALITY,
      format: 'jpeg',
      base64: true,
    });

    if (!result.base64 || result.base64.trim().length === 0) {
      throw new InfrastructureError(
        'IMAGE_NORMALIZATION_FAILED',
        `Image manipulator returned empty base64 for "${input.uri}".`,
      );
    }

    return {
      base64: result.base64,
      mimeType: 'image/jpeg',
    };
  }

  async loadBase64(uri: string): Promise<NormalizedImagePayload> {
    const result = await this.driver.manipulate(uri, [], {
      compress: DEFAULT_JPEG_QUALITY,
      format: 'jpeg',
      base64: true,
    });

    if (!result.base64 || result.base64.trim().length === 0) {
      throw new InfrastructureError(
        'SHOT_IMAGE_LOAD_FAILED',
        `Failed to read base64 payload for "${uri}".`,
      );
    }

    return {
      base64: result.base64,
      mimeType: 'image/jpeg',
    };
  }
}

export function createExpoImageManipulatorDriver(): ImageManipulatorDriver {
  const ImageManipulator = require('expo-image-manipulator') as typeof ImageManipulatorModule;
  return {
    manipulate: (uri, actions, options) =>
      ImageManipulator.manipulateAsync(uri, [...actions], {
        compress: options.compress,
        format:
          options.format === 'png'
            ? ImageManipulator.SaveFormat.PNG
            : ImageManipulator.SaveFormat.JPEG,
        base64: options.base64,
      }),
  };
}
