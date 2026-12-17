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
      ? `Pose guide mode: "${input.activeGuide.title}" (${input.activeGuide.framingHint}).`
      : 'Free camera mode: no fixed silhouette, coach natural framing, posture, and expression.';

    const prompt = [
      'You are a fast live photography coach.',
      guideContext,
      'Give ONE short actionable Spanish cue (max 7 words) like "Girá la cabeza un poco a la izquierda", "Centrate más en el cuadro", "Acercate un paso", or "¡Listo, mantené así!".',
      'Estimate normalized subjectBox (0..1) around the person if visible.',
      'Respond ONLY with JSON:',
      '{"instruction":"short Spanish cue","urgency":"ADJUST|HOLD|CAPTURE_NOW","confidenceScore":0.0-1.0,"subjectBox":{"x":0.2,"y":0.15,"width":0.6,"height":0.7}}',
    ].join(' ');

    const rawText = await this.client.generateJsonText([
      { text: prompt },
      { inlineData: { mimeType: input.mimeType, data: input.frameBase64 } },
    ]);

    return GeminiResponseParser.parseCoachingFeedback(rawText, this.nowFn());
  }
}
