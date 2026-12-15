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
      'You are a fast, real-time photography, expression, and pose coach.',
      guideContext,
      'Give one ultra-short Spanish micro-instruction (max 6 words) like "Abrí los ojos", "Sonreí con los dientes", "Mové la cabeza a la derecha", "Bajá el mentón", or "¡Perfecto, mantené así!".',
      'Also evaluate lighting flatness/brightness and framing distance.',
      'Respond ONLY with a JSON object:',
      '{"instruction":"ultra-short cue in Spanish","urgency":"ADJUST|HOLD|CAPTURE_NOW","confidenceScore":0.0-1.0,"cameraAdjustment":{"recommendedZoom":0.0-0.5,"recommendedSoftLight":true,"recommendedSoftLightIntensity":0.0-1.0,"lightingNote":"short Spanish note"}}',
    ].join(' ');

    const rawText = await this.client.generateJsonText([
      { text: prompt },
      { inlineData: { mimeType: input.mimeType, data: input.frameBase64 } },
    ]);

    return GeminiResponseParser.parseCoachingFeedback(rawText, this.nowFn());
  }
}
