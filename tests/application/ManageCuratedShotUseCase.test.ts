import { describe, expect, it, vi } from 'vitest';
import { ManageCuratedShotUseCase } from '@application/useCases/ManageCuratedShotUseCase';
import { DomainError } from '@domain/errors/DomainError';
import type { PhotoLibraryPort } from '@domain/ports/PhotoLibraryPort';

function createMockLibrary(): PhotoLibraryPort {
  return {
    deleteLocalShot: vi.fn().mockResolvedValue(undefined),
    saveToGallery: vi.fn().mockResolvedValue(undefined),
  };
}

describe('ManageCuratedShotUseCase', () => {
  it('deletes a shot by uri via PhotoLibraryPort', async () => {
    const library = createMockLibrary();
    const useCase = new ManageCuratedShotUseCase(library);

    await useCase.discardShot('file:///burst/shot-1.jpg');

    expect(library.deleteLocalShot).toHaveBeenCalledWith('file:///burst/shot-1.jpg');
  });

  it('saves a shot to the device gallery via PhotoLibraryPort', async () => {
    const library = createMockLibrary();
    const useCase = new ManageCuratedShotUseCase(library);

    await useCase.saveShot('file:///burst/shot-2.jpg');

    expect(library.saveToGallery).toHaveBeenCalledWith('file:///burst/shot-2.jpg');
  });

  it('discards all provided uris in batch and returns count', async () => {
    const library = createMockLibrary();
    const useCase = new ManageCuratedShotUseCase(library);

    const count = await useCase.discardAll([
      'file:///burst/shot-3.jpg',
      'file:///burst/shot-4.jpg',
    ]);

    expect(count).toBe(2);
    expect(library.deleteLocalShot).toHaveBeenCalledTimes(2);
  });

  it('rejects empty uris with DomainError', async () => {
    const library = createMockLibrary();
    const useCase = new ManageCuratedShotUseCase(library);

    await expect(useCase.discardShot('   ')).rejects.toThrow(DomainError);
    await expect(useCase.saveShot('')).rejects.toThrow(DomainError);
    expect(library.deleteLocalShot).not.toHaveBeenCalled();
    expect(library.saveToGallery).not.toHaveBeenCalled();
  });
});
