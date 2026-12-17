import { describe, expect, it } from 'vitest';
import { CoachingFrameSequencer } from '@domain/validation/CoachingFrameSequencer';

describe('CoachingFrameSequencer', () => {
  it('generates monotonically increasing request sequence ids', () => {
    const sequencer = new CoachingFrameSequencer();

    expect(sequencer.nextRequestSeq()).toBe(1);
    expect(sequencer.nextRequestSeq()).toBe(2);
    expect(sequencer.nextRequestSeq()).toBe(3);
  });

  it('marks older responses as stale once a newer request is issued', () => {
    const sequencer = new CoachingFrameSequencer();
    const seq1 = sequencer.nextRequestSeq();
    const seq2 = sequencer.nextRequestSeq();

    expect(sequencer.isStale(seq1)).toBe(true);
    expect(sequencer.isStale(seq2)).toBe(false);
    expect(sequencer.acceptIfFresh(seq1, 'old')).toBeNull();
    expect(sequencer.acceptIfFresh(seq2, 'fresh')).toBe('fresh');
  });

  it('resets sequence tracking cleanly', () => {
    const sequencer = new CoachingFrameSequencer();
    sequencer.nextRequestSeq();
    sequencer.reset();

    expect(sequencer.latestSeq).toBe(0);
    expect(sequencer.nextRequestSeq()).toBe(1);
  });
});
