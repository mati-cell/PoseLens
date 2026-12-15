export interface HapticsPort {
  triggerLight(): Promise<void>;
  triggerSuccess(): Promise<void>;
}
