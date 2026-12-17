export class CoachingFrameSequencer {
  private currentSeq = 0;

  get latestSeq(): number {
    return this.currentSeq;
  }

  nextRequestSeq(): number {
    this.currentSeq += 1;
    return this.currentSeq;
  }

  isStale(responseSeq: number): boolean {
    return responseSeq < this.currentSeq;
  }

  acceptIfFresh<T>(responseSeq: number, payload: T): T | null {
    if (responseSeq !== this.currentSeq) {
      return null;
    }
    return payload;
  }

  reset(): void {
    this.currentSeq = 0;
  }
}
