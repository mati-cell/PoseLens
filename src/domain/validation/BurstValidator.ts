import { InvalidBurstError } from '@domain/errors/DomainError';
import type { ShotCandidate } from '@domain/models/ShotCandidate';

export const MIN_BURST_SHOTS = 2;
export const MAX_BURST_SHOTS = 10;

export const BurstValidator = {
  validate(shots: readonly ShotCandidate[]): readonly ShotCandidate[] {
    if (shots.length < MIN_BURST_SHOTS) {
      throw new InvalidBurstError(
        `A burst requires at least ${MIN_BURST_SHOTS} shots, received ${shots.length}.`,
      );
    }

    if (shots.length > MAX_BURST_SHOTS) {
      throw new InvalidBurstError(
        `A burst cannot exceed ${MAX_BURST_SHOTS} shots, received ${shots.length}.`,
      );
    }

    const seenIds = new Set<string>();

    for (const shot of shots) {
      if (shot.id.trim().length === 0) {
        throw new InvalidBurstError('Every shot candidate must have a non-empty id.');
      }

      if (seenIds.has(shot.id)) {
        throw new InvalidBurstError(`Duplicate shot id detected in burst: "${shot.id}".`);
      }
      seenIds.add(shot.id);

      if (shot.uri.trim().length === 0) {
        throw new InvalidBurstError(`Shot "${shot.id}" must have a non-empty uri.`);
      }

      if (shot.width <= 0 || shot.height <= 0) {
        throw new InvalidBurstError(
          `Shot "${shot.id}" must have positive dimensions (received ${shot.width}x${shot.height}).`,
        );
      }
    }

    return Object.freeze([...shots]);
  },
};
