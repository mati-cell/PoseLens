import type { PhotoLibraryPort } from '@domain/index';
import { InfrastructureError } from '@infrastructure/errors/InfrastructureError';

export interface FileDeletionDriver {
  deleteAsync(uri: string, options?: { readonly idempotent?: boolean }): Promise<void>;
}

export class ExpoFilePhotoLibraryAdapter implements PhotoLibraryPort {
  constructor(private readonly driver: FileDeletionDriver) {}

  async deleteLocalShot(uri: string): Promise<void> {
    try {
      await this.driver.deleteAsync(uri, { idempotent: true });
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Unknown filesystem error';
      throw new InfrastructureError('FILE_DELETE_FAILED', `Could not delete shot "${uri}": ${reason}`);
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
