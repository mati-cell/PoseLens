import { describe, expect, it } from 'vitest';
import { InfrastructureError } from '@infrastructure/errors/InfrastructureError';
import { GeminiResponseParser } from '@infrastructure/gemini/GeminiResponseParser';

describe('GeminiResponseParser', () => {
  describe('parseCoachingFeedback', () => {
    it('parses valid JSON coaching feedback', () => {
      const raw = JSON.stringify({
        instruction: 'Gira los hombros 15 grados hacia la luz.',
        urgency: 'ADJUST',
        confidenceScore: 0.88,
      });

      const parsed = GeminiResponseParser.parseCoachingFeedback(raw, 1_700_000_000_000);

      expect(parsed).toEqual({
        instruction: 'Gira los hombros 15 grados hacia la luz.',
        urgency: 'ADJUST',
        confidenceScore: 0.88,
        issuedAtEpochMs: 1_700_000_000_000,
      });
    });

    it('strips markdown code fences before parsing', () => {
      const raw = '```json\n{"instruction":"Perfecto, dispara ahora.","urgency":"CAPTURE_NOW","confidenceScore":0.97}\n```';

      const parsed = GeminiResponseParser.parseCoachingFeedback(raw, 1_700_000_000_000);

      expect(parsed.urgency).toBe('CAPTURE_NOW');
      expect(parsed.instruction).toBe('Perfecto, dispara ahora.');
    });

    it('parses optional cameraAdjustment recommendations from Gemini feedback', () => {
      const raw = JSON.stringify({
        instruction: 'Acerca un poco el encuadre.',
        urgency: 'ADJUST',
        confidenceScore: 0.91,
        cameraAdjustment: {
          recommendedZoom: 0.25,
          recommendedSoftLight: true,
          recommendedSoftLightIntensity: 0.75,
          lightingNote: 'Luz plana: activa Soft Light al 75% y usa zoom 2x.',
        },
      });

      const parsed = GeminiResponseParser.parseCoachingFeedback(raw, 1_700_000_000_000);

      expect(parsed.cameraAdjustment).toEqual({
        recommendedZoom: 0.25,
        recommendedSoftLight: true,
        recommendedSoftLightIntensity: 0.75,
        lightingNote: 'Luz plana: activa Soft Light al 75% y usa zoom 2x.',
      });
    });

    it('parses optional subjectBox into a normalized SUBJECT_ESTIMATE framingZone', () => {
      const raw = JSON.stringify({
        instruction: 'Centrate un poco más.',
        urgency: 'ADJUST',
        confidenceScore: 0.89,
        subjectBox: { x: 0.25, y: 0.15, width: 0.5, height: 0.65 },
      });

      const parsed = GeminiResponseParser.parseCoachingFeedback(raw, 1_700_000_000_000);

      expect(parsed.framingZone).toEqual({
        kind: 'SUBJECT_ESTIMATE',
        box: { x: 0.25, y: 0.15, width: 0.5, height: 0.65 },
        label: 'Sujeto detectado',
      });
    });

    it('throws InfrastructureError on malformed JSON or invalid urgency', () => {
      expect(() =>
        GeminiResponseParser.parseCoachingFeedback('not-json', 1_700_000_000_000),
      ).toThrow(InfrastructureError);

      expect(() =>
        GeminiResponseParser.parseCoachingFeedback(
          JSON.stringify({ instruction: 'Hola', urgency: 'UNKNOWN', confidenceScore: 0.5 }),
          1_700_000_000_000,
        ),
      ).toThrow(InfrastructureError);
    });
  });

  describe('parseCuratedBurst', () => {
    it('parses a valid curated burst JSON array', () => {
      const raw = JSON.stringify([
        {
          shotId: 'shot-1',
          category: 'POST',
          score: 94,
          rationale: 'Nitidez excelente en ojos y luz suave equilibrada.',
        },
        {
          shotId: 'shot-2',
          category: 'DELETE',
          score: 32,
          rationale: 'Parpadeo parcial y desenfoque por movimiento.',
        },
      ]);

      const results = GeminiResponseParser.parseCuratedBurst(raw);

      expect(results).toHaveLength(2);
      expect(results[0]?.category).toBe('POST');
      expect(results[1]?.category).toBe('DELETE');
    });

    it('throws InfrastructureError when category or score is invalid', () => {
      const badCategory = JSON.stringify([
        { shotId: 'shot-1', category: 'MAYBE', score: 70, rationale: 'Ok.' },
      ]);

      expect(() => GeminiResponseParser.parseCuratedBurst(badCategory)).toThrow(InfrastructureError);
      expect(() => GeminiResponseParser.parseCuratedBurst('{"not":"an-array"}')).toThrow(
        InfrastructureError,
      );
    });
  });
});
