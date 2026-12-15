import { describe, expect, it, vi } from 'vitest';
import { InfrastructureError } from '@infrastructure/errors/InfrastructureError';
import {
  ExpoFilePhotoLibraryAdapter,
  type FileDeletionDriver,
  type MediaLibraryDriver,
} from '@infrastructure/media/ExpoFilePhotoLibraryAdapter';

describe('ExpoFilePhotoLibraryAdapter', () => {
  it('deletes local shot file idempotently', async () => {
    const fileDriver: FileDeletionDriver = {
      deleteAsync: vi.fn().mockResolvedValue(undefined),
    };
    const mediaDriver: MediaLibraryDriver = {
      requestPermissionsAsync: vi.fn(),
      saveToLibraryAsync: vi.fn(),
    };

    const adapter = new ExpoFilePhotoLibraryAdapter(fileDriver, mediaDriver);
    await adapter.deleteLocalShot('file:///burst/shot-1.jpg');

    expect(fileDriver.deleteAsync).toHaveBeenCalledWith('file:///burst/shot-1.jpg', {
      idempotent: true,
    });
  });

  it('requests permission and saves shot to device gallery', async () => {
    const fileDriver: FileDeletionDriver = {
      deleteAsync: vi.fn(),
    };
    const mediaDriver: MediaLibraryDriver = {
      requestPermissionsAsync: vi.fn().mockResolvedValue({ granted: true }),
      saveToLibraryAsync: vi.fn().mockResolvedValue(undefined),
    };

    const adapter = new ExpoFilePhotoLibraryAdapter(fileDriver, mediaDriver);
    await adapter.saveToGallery('file:///burst/shot-2.jpg');

    expect(mediaDriver.requestPermissionsAsync).toHaveBeenCalledTimes(1);
    expect(mediaDriver.saveToLibraryAsync).toHaveBeenCalledWith('file:///burst/shot-2.jpg');
  });

  it('throws InfrastructureError when gallery permission is denied', async () => {
    const fileDriver: FileDeletionDriver = {
      deleteAsync: vi.fn(),
    };
    const mediaDriver: MediaLibraryDriver = {
      requestPermissionsAsync: vi.fn().mockResolvedValue({ granted: false }),
      saveToLibraryAsync: vi.fn(),
    };

    const adapter = new ExpoFilePhotoLibraryAdapter(fileDriver, mediaDriver);

    await expect(adapter.saveToGallery('file:///burst/shot-2.jpg')).rejects.toThrow(
      InfrastructureError,
    );
    expect(mediaDriver.saveToLibraryAsync).not.toHaveBeenCalled();
  });
});
