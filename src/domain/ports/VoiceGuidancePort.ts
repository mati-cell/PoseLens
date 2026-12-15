export interface VoiceGuidancePort {
  speak(instruction: string): Promise<void>;
  stop(): Promise<void>;
}
