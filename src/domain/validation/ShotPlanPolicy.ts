import type { PoseCategory, PoseGuide } from '@domain/models/PoseGuide';
import {
  CAMERA_ZOOM_PRESETS,
  type CameraZoomPreset,
} from '@domain/validation/CameraZoomPolicy';

export const CAMERA_HEIGHTS = ['LOW', 'WAIST', 'CHEST', 'EYE_LEVEL', 'HIGH'] as const;

export type CameraHeight = (typeof CAMERA_HEIGHTS)[number];

export type RecommendedZoomMultiplier = 1 | 1.5 | 2;

export interface CameraShotPlan {
  readonly cameraHeight: CameraHeight;
  readonly recommendedZoom: RecommendedZoomMultiplier;
  readonly angleHint?: string;
}

export const CAMERA_HEIGHT_LABELS: Record<CameraHeight, string> = {
  LOW: 'Cámara baja',
  WAIST: 'Altura cintura',
  CHEST: 'Altura pecho',
  EYE_LEVEL: 'Nivel ojos',
  HIGH: 'Picado',
};

const ZOOM_COMPARISON_TOLERANCE = 0.05;

const PRESET_ID_BY_MULTIPLIER: Record<RecommendedZoomMultiplier, CameraZoomPreset['id']> = {
  1: '1x',
  1.5: '1.5x',
  2: '2x',
};

const MULTIPLIER_BY_PRESET_ID: Record<CameraZoomPreset['id'], RecommendedZoomMultiplier> = {
  '1x': 1,
  '1.5x': 1.5,
  '2x': 2,
};

const FALLBACK_PLAN_BY_CATEGORY: Record<PoseCategory, CameraShotPlan> = {
  STANDING: { cameraHeight: 'WAIST', recommendedZoom: 1, angleHint: 'Recto' },
  THREE_QUARTER: { cameraHeight: 'CHEST', recommendedZoom: 1.5, angleHint: 'Recto' },
  LEANING: { cameraHeight: 'CHEST', recommendedZoom: 1, angleHint: 'Recto' },
  SEATED: { cameraHeight: 'CHEST', recommendedZoom: 1.5, angleHint: 'Recto' },
  WALKING: { cameraHeight: 'WAIST', recommendedZoom: 1, angleHint: 'Recto' },
  MIRROR: { cameraHeight: 'CHEST', recommendedZoom: 1, angleHint: 'Recto' },
  SELFIE: { cameraHeight: 'EYE_LEVEL', recommendedZoom: 1, angleHint: 'Leve picado' },
  PORTRAIT: { cameraHeight: 'EYE_LEVEL', recommendedZoom: 2, angleHint: 'Recto' },
};

function isValidShotPlan(plan: CameraShotPlan | undefined): plan is CameraShotPlan {
  if (!plan) {
    return false;
  }
  const heightValid = CAMERA_HEIGHTS.includes(plan.cameraHeight);
  const zoomValid = plan.recommendedZoom === 1 || plan.recommendedZoom === 1.5 || plan.recommendedZoom === 2;
  return heightValid && zoomValid;
}

function resolveForPose(pose: PoseGuide): CameraShotPlan;
function resolveForPose(pose: PoseGuide | null | undefined): CameraShotPlan | null;
function resolveForPose(pose: PoseGuide | null | undefined): CameraShotPlan | null {
  if (!pose) {
    return null;
  }
  if (isValidShotPlan(pose.shotPlan)) {
    return pose.shotPlan;
  }
  return FALLBACK_PLAN_BY_CATEGORY[pose.category];
}

/**
 * Pure domain rules for per-pose camera height, framing angle hints, and zoom recommendations.
 */
export const ShotPlanPolicy = {
  getHeightLabel(height: CameraHeight): string {
    return CAMERA_HEIGHT_LABELS[height];
  },

  formatZoomMultiplier(multiplier: RecommendedZoomMultiplier): string {
    return `${multiplier}×`;
  },

  formatShotPlanBadge(plan: CameraShotPlan): string {
    const heightLabel = CAMERA_HEIGHT_LABELS[plan.cameraHeight];
    return `${heightLabel} · ${ShotPlanPolicy.formatZoomMultiplier(plan.recommendedZoom)}`;
  },

  isZoomMatchingRecommendation(
    currentZoom: number,
    recommendedZoom: RecommendedZoomMultiplier,
  ): boolean {
    if (!Number.isFinite(currentZoom)) {
      return false;
    }
    return Math.abs(currentZoom - recommendedZoom) <= ZOOM_COMPARISON_TOLERANCE;
  },

  getPresetForRecommendedZoom(recommendedZoom: RecommendedZoomMultiplier): CameraZoomPreset {
    const targetId = PRESET_ID_BY_MULTIPLIER[recommendedZoom];
    return (
      CAMERA_ZOOM_PRESETS.find((preset) => preset.id === targetId) ?? CAMERA_ZOOM_PRESETS[0]!
    );
  },

  getZoomMultiplierForPreset(preset: CameraZoomPreset): RecommendedZoomMultiplier {
    return MULTIPLIER_BY_PRESET_ID[preset.id];
  },

  resolveShotPlanForPose: resolveForPose,
};
