import {
  type CameraAdjustmentSuggestion,
  CURATED_SHOT_CATEGORIES,
  type CoachingFeedback,
  type CoachingUrgency,
  type CuratedShotCategory,
  type CuratedShotResult,
  type FramingGuideZone,
  FramingZonePolicy,
} from '@domain/index';
import { InfrastructureError } from '@infrastructure/errors/InfrastructureError';

const VALID_URGENCIES: readonly CoachingUrgency[] = ['ADJUST', 'HOLD', 'CAPTURE_NOW'];

function stripCodeFences(rawText: string): string {
  const trimmed = rawText.trim();
  const fenceMatch = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  return fenceMatch?.[1]?.trim() ?? trimmed;
}

function parseJson(rawText: string): unknown {
  const cleaned = stripCodeFences(rawText);
  try {
    return JSON.parse(cleaned);
  } catch {
    throw new InfrastructureError('GEMINI_INVALID_JSON', 'Gemini returned malformed JSON.');
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseCameraAdjustment(raw: unknown): CameraAdjustmentSuggestion | undefined {
  if (!isRecord(raw)) {
    return undefined;
  }

  const {
    recommendedZoom,
    recommendedSoftLight,
    recommendedSoftLightIntensity,
    lightingNote,
  } = raw;

  if (typeof lightingNote !== 'string' || lightingNote.trim().length === 0) {
    return undefined;
  }

  return {
    ...(typeof recommendedZoom === 'number' &&
    Number.isFinite(recommendedZoom) &&
    recommendedZoom >= 0 &&
    recommendedZoom <= 1
      ? { recommendedZoom }
      : {}),
    ...(typeof recommendedSoftLight === 'boolean' ? { recommendedSoftLight } : {}),
    ...(typeof recommendedSoftLightIntensity === 'number' &&
    Number.isFinite(recommendedSoftLightIntensity) &&
    recommendedSoftLightIntensity >= 0 &&
    recommendedSoftLightIntensity <= 1
      ? { recommendedSoftLightIntensity }
      : {}),
    lightingNote: lightingNote.trim(),
  };
}

function parseSubjectZone(raw: unknown): FramingGuideZone | undefined {
  if (!isRecord(raw)) {
    return undefined;
  }

  const { x, y, width, height } = raw;
  if (
    typeof x !== 'number' ||
    typeof y !== 'number' ||
    typeof width !== 'number' ||
    typeof height !== 'number'
  ) {
    return undefined;
  }

  try {
    const box = FramingZonePolicy.normalizeBox({ x, y, width, height });
    return {
      kind: 'SUBJECT_ESTIMATE',
      box,
      label: 'Sujeto detectado',
    };
  } catch {
    return undefined;
  }
}

export const GeminiResponseParser = {
  parseCoachingFeedback(rawText: string, issuedAtEpochMs: number): CoachingFeedback {
    const parsed = parseJson(rawText);
    if (!isRecord(parsed)) {
      throw new InfrastructureError(
        'GEMINI_INVALID_COACHING_SCHEMA',
        'Coaching feedback payload must be a JSON object.',
      );
    }

    const { instruction, urgency, confidenceScore, subjectBox, cameraAdjustment } = parsed;

    if (typeof instruction !== 'string' || instruction.trim().length === 0) {
      throw new InfrastructureError(
        'GEMINI_INVALID_COACHING_SCHEMA',
        'Coaching feedback requires a non-empty instruction string.',
      );
    }

    if (typeof urgency !== 'string' || !VALID_URGENCIES.includes(urgency as CoachingUrgency)) {
      throw new InfrastructureError(
        'GEMINI_INVALID_COACHING_SCHEMA',
        `Invalid coaching urgency "${String(urgency)}".`,
      );
    }

    if (
      typeof confidenceScore !== 'number' ||
      !Number.isFinite(confidenceScore) ||
      confidenceScore < 0 ||
      confidenceScore > 1
    ) {
      throw new InfrastructureError(
        'GEMINI_INVALID_COACHING_SCHEMA',
        `Invalid confidenceScore "${String(confidenceScore)}". Expected 0..1.`,
      );
    }

    const parsedZone = parseSubjectZone(subjectBox);
    const parsedAdjustment = parseCameraAdjustment(cameraAdjustment);

    return {
      instruction: instruction.trim(),
      urgency: urgency as CoachingUrgency,
      confidenceScore,
      issuedAtEpochMs,
      ...(parsedZone ? { framingZone: parsedZone } : {}),
      ...(parsedAdjustment ? { cameraAdjustment: parsedAdjustment } : {}),
    };
  },

  parseCuratedBurst(rawText: string): readonly CuratedShotResult[] {
    const parsed = parseJson(rawText);
    if (!Array.isArray(parsed)) {
      throw new InfrastructureError(
        'GEMINI_INVALID_CURATION_SCHEMA',
        'Burst curation payload must be a JSON array.',
      );
    }

    return parsed.map((item, index) => {
      if (!isRecord(item)) {
        throw new InfrastructureError(
          'GEMINI_INVALID_CURATION_SCHEMA',
          `Curated item at index ${index} must be an object.`,
        );
      }

      const { shotId, category, score, rationale } = item;

      if (typeof shotId !== 'string' || shotId.trim().length === 0) {
        throw new InfrastructureError(
          'GEMINI_INVALID_CURATION_SCHEMA',
          `Curated item at index ${index} requires a non-empty shotId.`,
        );
      }

      if (
        typeof category !== 'string' ||
        !CURATED_SHOT_CATEGORIES.includes(category as CuratedShotCategory)
      ) {
        throw new InfrastructureError(
          'GEMINI_INVALID_CURATION_SCHEMA',
          `Invalid category "${String(category)}" for shot "${shotId}".`,
        );
      }

      if (typeof score !== 'number' || !Number.isFinite(score) || score < 0 || score > 100) {
        throw new InfrastructureError(
          'GEMINI_INVALID_CURATION_SCHEMA',
          `Invalid score "${String(score)}" for shot "${shotId}". Expected 0..100.`,
        );
      }

      if (typeof rationale !== 'string' || rationale.trim().length === 0) {
        throw new InfrastructureError(
          'GEMINI_INVALID_CURATION_SCHEMA',
          `Curated item "${shotId}" requires a non-empty rationale.`,
        );
      }

      return {
        shotId: shotId.trim(),
        category: category as CuratedShotCategory,
        score: Math.round(score),
        rationale: rationale.trim(),
      };
    });
  },
};
