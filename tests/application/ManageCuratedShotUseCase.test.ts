import { describe, expect, it, vi } from 'vitest';
import { ManageCuratedShotUseCase } from '@application/useCases/ManageCuratedShotUseCase';
import { DomainError } from '@domain/errors/DomainError';
import type { PhotoLibraryPort } from '@domain/ports/PhotoLibraryPort';

describe('ManageCuratedShotUseCase', () => {
  it('deletes a shot by uri via PhotoLibraryPort', async () => {
    const library: PhotoLibraryPort = {
      deleteLocalShot: vi.fn().mockResolvedValue(undefined),
    };

    const useCase = new ManageCuratedShotUseCase(library);
    await useCase.discardShot('file:///burst/shot-1.jpg');

    expect(library.deleteLocalShot).toHaveBeenCalledWith('file:///burst/shot-1.jpg');
  });

  it('rejects empty uris with DomainError', async () => {
    const library: PhotoLibraryPort = {
      deleteLocalShot: vi.fn(),
    };

    const useCase = new ManageCuratedShotUseCase(library);

    await expect(useCase.discardShot('   ')).rejects.toThrow(DomainError);
    expect(library.deleteLocalShot).not.toHaveBeenCalled();
  });
});
