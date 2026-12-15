import { describe, expect, it, vi } from 'vitest';
import { InfrastructureError } from '@infrastructure/errors/InfrastructureError';
import {
  ExpoImageNormalizerAdapter,
  type ImageManipulatorDriver,
} from '@infrastructure/media/ExpoImageNormalizerAdapter';

describe('ExpoImageNormalizerAdapter', () => {
  it('resizes oversized images using ImagePayloadPolicy and returns base64 payload', async () => {
    const driver: ImageManipulatorDriver = {
      manipulate: vi.fn().mockResolvedValue({
        uri: 'file:///normalized.jpg',
        width: 576,
        height: 1024,
        base64: 'bm9ybWFsaXplZA==',
      }),
    };

    const adapter = new ExpoImageNormalizerAdapter(driver);
    const result = await adapter.normalizeForAnalysis({
      uri: 'file:///original.jpg',
      width: 1080,
      height: 1920,
    });

    expect(driver.manipulate).toHaveBeenCalledWith(
      'file:///original.jpg',
      [{ resize: { width: 576, height: 1024 } }],
      expect.objectContaining({ base64: true, format: 'jpeg' }),
    );
    expect(result).toEqual({
      base64: 'bm9ybWFsaXplZA==',
      mimeType: 'image/jpeg',
    });
  });

  it('compresses without resizing when dimensions already fit within max edge', async () => {
    const driver: ImageManipulatorDriver = {
      manipulate: vi.fn().mockResolvedValue({
        uri: 'file:///compressed.jpg',
        width: 800,
        height: 600,
        base64: 'Y29tcHJlc3NlZA==',
      }),
    };

    const adapter = new ExpoImageNormalizerAdapter(driver);
    await adapter.normalizeForAnalysis({
      uri: 'file:///small.jpg',
      width: 800,
      height: 600,
    });

    expect(driver.manipulate).toHaveBeenCalledWith(
      'file:///small.jpg',
      [],
      expect.objectContaining({ base64: true, format: 'jpeg' }),
    );
  });

  it('throws InfrastructureError if base64 output is missing', async () => {
    const driver: ImageManipulatorDriver = {
      manipulate: vi.fn().mockResolvedValue({
        uri: 'file:///no-b64.jpg',
        width: 800,
        height: 600,
      }),
    };

    const adapter = new ExpoImageNormalizerAdapter(driver);

    await expect(
      adapter.normalizeForAnalysis({ uri: 'file:///small.jpg', width: 800, height: 600 }),
    ).rejects.toThrow(InfrastructureError);
  });
});
