import type { PhotoLibraryPort } from '@domain/index';
import { InfrastructureError } from '@infrastructure/errors/InfrastructureError';

export interface FileDeletionDriver {
  deleteAsync(uri: string, options?: { readonly idempotent?: boolean }): Promise<void>;
}

export interface MediaLibraryDriver {
  requestPermissionsAsync(): Promise<{ readonly granted: boolean }>;
  saveToLibraryAsync(uri: string): Promise<void>;
}

export class ExpoFilePhotoLibraryAdapter implements PhotoLibraryPort {
  constructor(
    private readonly fileDriver: FileDeletionDriver,
    private readonly mediaDriver: MediaLibraryDriver,
  ) {}

  async deleteLocalShot(uri: string): Promise<void> {
    try {
      await this.fileDriver.deleteAsync(uri, { idempotent: true });
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Unknown filesystem error';
      throw new InfrastructureError('FILE_DELETE_FAILED', `Could not delete shot "${uri}": ${reason}`);
    }
  }

  async saveToGallery(uri: string): Promise<void> {
    const permission = await this.mediaDriver.requestPermissionsAsync();
    if (!permission.granted) {
      throw new InfrastructureError(
        'MEDIA_LIBRARY_PERMISSION_DENIED',
        'Permiso denegado para guardar fotos en la galería.',
      );
    }

    try {
      await this.mediaDriver.saveToLibraryAsync(uri);
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Unknown media library error';
      throw new InfrastructureError(
        'MEDIA_LIBRARY_SAVE_FAILED',
        `Could not save shot "${uri}" to gallery: ${reason}`,
      );
    }
  }
}

export function createExpoFileDeletionDriver(): FileDeletionDriver {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const FileSystem = require('expo-file-system') as typeof import('expo-file-system');
  return {
    deleteAsync: (uri, options) => FileSystem.deleteAsync(uri, options),
  };
}

export function createExpoMediaLibraryDriver(): MediaLibraryDriver {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const MediaLibrary = require('expo-media-library') as typeof import('expo-media-library');
  return {
    requestPermissionsAsync: () => MediaLibrary.requestPermissionsAsync(),
    saveToLibraryAsync: (uri) => MediaLibrary.saveToLibraryAsync(uri),
  };
}
