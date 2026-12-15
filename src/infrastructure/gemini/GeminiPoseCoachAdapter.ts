import type { AnalyzeFrameInput, CoachingFeedback, PoseCoachPort } from '@domain/index';
import { type GeminiClientOptions, GeminiHttpClient } from './GeminiHttpClient';
import { GeminiResponseParser } from './GeminiResponseParser';

export interface GeminiPoseCoachOptions extends GeminiClientOptions {
  readonly nowFn?: () => number;
}

export class GeminiPoseCoachAdapter implements PoseCoachPort {
  private readonly client: GeminiHttpClient;
  private readonly nowFn: () => number;

  constructor(options: GeminiPoseCoachOptions) {
    this.client = new GeminiHttpClient(options);
    this.nowFn = options.nowFn ?? Date.now;
  }

  async analyzeFrame(input: AnalyzeFrameInput): Promise<CoachingFeedback> {
    const guideContext = input.activeGuide
      ? `Target pose: "${input.activeGuide.title}" (${input.activeGuide.framingHint}).`
      : 'General portrait/selfie framing.';

    const prompt = [
      'You are a concise real-time photography, lighting, and pose coach.',
      guideContext,
      'Evaluate posture, framing distance, lighting flatness/brightness, and sharpness.',
      'Respond ONLY with a JSON object:',
      '{"instruction":"short actionable cue in Spanish (max 12 words)","urgency":"ADJUST|HOLD|CAPTURE_NOW","confidenceScore":0.0-1.0,"cameraAdjustment":{"recommendedZoom":0.0-0.5,"recommendedSoftLight":true,"recommendedSoftLightIntensity":0.0-1.0,"lightingNote":"short Spanish note on light/focus/zoom"}}',
    ].join(' ');

    const rawText = await this.client.generateJsonText([
      { text: prompt },
      { inlineData: { mimeType: input.mimeType, data: input.frameBase64 } },
    ]);

    return GeminiResponseParser.parseCoachingFeedback(rawText, this.nowFn());
  }
}
