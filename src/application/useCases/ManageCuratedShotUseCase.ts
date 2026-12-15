import { DomainError } from '@domain/errors/DomainError';
import type { PhotoLibraryPort } from '@domain/ports/PhotoLibraryPort';

function requireNonEmptyUri(uri: string): string {
  const trimmed = uri.trim();
  if (trimmed.length === 0) {
    throw new DomainError('EMPTY_SHOT_URI', 'Shot uri must be a non-empty string.');
  }
  return trimmed;
}

export class ManageCuratedShotUseCase {
  constructor(private readonly photoLibrary: PhotoLibraryPort) {}

  async discardShot(uri: string): Promise<void> {
    await this.photoLibrary.deleteLocalShot(requireNonEmptyUri(uri));
  }

  async saveShot(uri: string): Promise<void> {
    await this.photoLibrary.saveToGallery(requireNonEmptyUri(uri));
  }

  async discardAll(uris: readonly string[]): Promise<number> {
    let deletedCount = 0;
    for (const uri of uris) {
      await this.discardShot(uri);
      deletedCount += 1;
    }
    return deletedCount;
  }
}
