import { DomainError } from '@domain/errors/DomainError';
import type { PhotoLibraryPort } from '@domain/ports/PhotoLibraryPort';

export class ManageCuratedShotUseCase {
  constructor(private readonly photoLibrary: PhotoLibraryPort) {}

  async discardShot(uri: string): Promise<void> {
    const trimmed = uri.trim();
    if (trimmed.length === 0) {
      throw new DomainError('EMPTY_SHOT_URI', 'Cannot discard a shot with an empty uri.');
    }
    await this.photoLibrary.deleteLocalShot(trimmed);
  }
}
