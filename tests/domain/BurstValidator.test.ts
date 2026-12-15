import { describe, expect, it } from 'vitest';
import { InvalidBurstError } from '@domain/errors/DomainError';
import type { ShotCandidate } from '@domain/models/ShotCandidate';
import {
  BurstValidator,
  MAX_BURST_SHOTS,
  MIN_BURST_SHOTS,
} from '@domain/validation/BurstValidator';

function createShot(index: number, overrides: Partial<ShotCandidate> = {}): ShotCandidate {
  return {
    id: `shot-${index}`,
    uri: `file:///burst/shot-${index}.jpg`,
    capturedAtEpochMs: 1_700_000_000_000 + index * 250,
    width: 1080,
    height: 1920,
    ...overrides,
  };
}

function createBurst(count: number): ShotCandidate[] {
  return Array.from({ length: count }, (_, idx) => createShot(idx + 1));
}

describe('BurstValidator', () => {
  it('accepts the minimum allowed burst size of 2 shots', () => {
    const burst = createBurst(MIN_BURST_SHOTS);

    const validated = BurstValidator.validate(burst);

    expect(validated).toHaveLength(2);
    expect(validated[0]?.id).toBe('shot-1');
    expect(validated[1]?.id).toBe('shot-2');
  });

  it('accepts the maximum allowed burst size of 10 shots', () => {
    const burst = createBurst(MAX_BURST_SHOTS);

    const validated = BurstValidator.validate(burst);

    expect(validated).toHaveLength(10);
  });

  it('rejects an empty burst', () => {
    expect(() => BurstValidator.validate([])).toThrow(InvalidBurstError);
  });

  it('rejects a burst with fewer than 2 shots', () => {
    const singleShot = createBurst(1);

    expect(() => BurstValidator.validate(singleShot)).toThrow(InvalidBurstError);
  });

  it('rejects a burst exceeding 10 shots', () => {
    const oversizedBurst = createBurst(11);

    expect(() => BurstValidator.validate(oversizedBurst)).toThrow(InvalidBurstError);
  });

  it('rejects a burst containing duplicate shot ids', () => {
    const burst = [createShot(1), createShot(1, { uri: 'file:///burst/other.jpg' })];

    expect(() => BurstValidator.validate(burst)).toThrow(InvalidBurstError);
  });

  it('rejects a shot with an empty id or uri', () => {
    const emptyIdBurst = [createShot(1, { id: '   ' }), createShot(2)];
    const emptyUriBurst = [createShot(1), createShot(2, { uri: '' })];

    expect(() => BurstValidator.validate(emptyIdBurst)).toThrow(InvalidBurstError);
    expect(() => BurstValidator.validate(emptyUriBurst)).toThrow(InvalidBurstError);
  });

  it('rejects a shot with non-positive dimensions', () => {
    const zeroWidthBurst = [createShot(1, { width: 0 }), createShot(2)];
    const negativeHeightBurst = [createShot(1), createShot(2, { height: -100 })];

    expect(() => BurstValidator.validate(zeroWidthBurst)).toThrow(InvalidBurstError);
    expect(() => BurstValidator.validate(negativeHeightBurst)).toThrow(InvalidBurstError);
  });
});
