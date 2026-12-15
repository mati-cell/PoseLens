export const TIMER_SECONDS_OPTIONS = [0, 3, 5, 10] as const;

export type CaptureTimerSeconds = (typeof TIMER_SECONDS_OPTIONS)[number];

export const CaptureTimerPolicy = {
  normalize(seconds: number): CaptureTimerSeconds {
    if (TIMER_SECONDS_OPTIONS.includes(seconds as CaptureTimerSeconds)) {
      return seconds as CaptureTimerSeconds;
    }
    return 0;
  },

  nextOption(current: CaptureTimerSeconds): CaptureTimerSeconds {
    const index = TIMER_SECONDS_OPTIONS.indexOf(current);
    const nextIndex = (index + 1) % TIMER_SECONDS_OPTIONS.length;
    return TIMER_SECONDS_OPTIONS[nextIndex] ?? 0;
  },
};
