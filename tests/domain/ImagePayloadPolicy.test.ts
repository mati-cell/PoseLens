import { describe, expect, it } from 'vitest';
import { DomainError } from '@domain/errors/DomainError';
import {
  DEFAULT_MAX_IMAGE_EDGE_PX,
  ImagePayloadPolicy,
} from '@domain/validation/ImagePayloadPolicy';

describe('ImagePayloadPolicy', () => {
  it('keeps dimensions unchanged when both edges fit within maxEdgePx', () => {
    const target = ImagePayloadPolicy.computeTargetDimensions(800, 600);

    expect(target).toEqual({ width: 800, height: 600, needsResize: false });
  });

  it('scales down landscape image preserving aspect ratio', () => {
    const target = ImagePayloadPolicy.computeTargetDimensions(4096, 2048);

    expect(target.width).toBe(DEFAULT_MAX_IMAGE_EDGE_PX);
    expect(target.height).toBe(512);
    expect(target.needsResize).toBe(true);
  });

  it('scales down portrait image preserving aspect ratio', () => {
    const target = ImagePayloadPolicy.computeTargetDimensions(1080, 1920);

    expect(target.height).toBe(DEFAULT_MAX_IMAGE_EDGE_PX);
    expect(target.width).toBe(576);
    expect(target.needsResize).toBe(true);
  });

  it('throws DomainError on non-positive source dimensions', () => {
    expect(() => ImagePayloadPolicy.computeTargetDimensions(0, 1000)).toThrow(DomainError);
    expect(() => ImagePayloadPolicy.computeTargetDimensions(1000, -5)).toThrow(DomainError);
  });
});
