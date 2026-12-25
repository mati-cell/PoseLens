import { describe, expect, it } from 'vitest';
import type { PoseCategory, PoseGuide } from '@domain/models/PoseGuide';
import { PoseGuideCatalog } from '@domain/models/PoseGuideCatalog';
import {
  CAMERA_HEIGHT_LABELS,
  CAMERA_HEIGHTS,
  type CameraShotPlan,
  ShotPlanPolicy,
} from '@domain/validation/ShotPlanPolicy';

describe('ShotPlanPolicy', () => {
  it('defines Spanish labels for every supported camera height', () => {
    expect(CAMERA_HEIGHTS).toEqual(['LOW', 'WAIST', 'CHEST', 'EYE_LEVEL', 'HIGH']);
    expect(CAMERA_HEIGHT_LABELS).toEqual({
      LOW: 'Cámara baja',
      WAIST: 'Altura cintura',
      CHEST: 'Altura pecho',
      EYE_LEVEL: 'Nivel ojos',
      HIGH: 'Picado',
    });
  });

  it('formats concise shot plan badge text with height and zoom multiplier', () => {
    const lowPlan: CameraShotPlan = {
      cameraHeight: 'LOW',
      recommendedZoom: 1,
      angleHint: 'Leve contrapicado',
    };
    const portraitPlan: CameraShotPlan = {
      cameraHeight: 'EYE_LEVEL',
      recommendedZoom: 2,
      angleHint: 'Recto',
    };
    const mediumPlan: CameraShotPlan = {
      cameraHeight: 'CHEST',
      recommendedZoom: 1.5,
    };

    expect(ShotPlanPolicy.formatShotPlanBadge(lowPlan)).toBe('Cámara baja · 1×');
    expect(ShotPlanPolicy.formatShotPlanBadge(portraitPlan)).toBe('Nivel ojos · 2×');
    expect(ShotPlanPolicy.formatShotPlanBadge(mediumPlan)).toBe('Altura pecho · 1.5×');
  });

  it('detects matching zoom accurately with floating-point tolerance', () => {
    expect(ShotPlanPolicy.isZoomMatchingRecommendation(1, 1)).toBe(true);
    expect(ShotPlanPolicy.isZoomMatchingRecommendation(1.500001, 1.5)).toBe(true);
    expect(ShotPlanPolicy.isZoomMatchingRecommendation(1.98, 2)).toBe(true);
    expect(ShotPlanPolicy.isZoomMatchingRecommendation(1, 1.5)).toBe(false);
    expect(ShotPlanPolicy.isZoomMatchingRecommendation(2, 1)).toBe(false);
    expect(ShotPlanPolicy.isZoomMatchingRecommendation(Number.NaN, 1)).toBe(false);
  });

  it('resolves explicit shotPlan on poses and falls back cleanly by category when omitted', () => {
    const explicitGuide: PoseGuide = {
      id: 'portrait_collar_adjust',
      title: 'Test portrait',
      category: 'PORTRAIT',
      subjectGender: 'MALE',
      overlayKey: 'portrait_collar_adjust',
      subjectCue: 'Cue',
      photographerCue: 'Photo cue',
      shotPlan: {
        cameraHeight: 'EYE_LEVEL',
        recommendedZoom: 2,
        angleHint: 'Recto',
      },
    };
    expect(ShotPlanPolicy.resolveShotPlanForPose(explicitGuide)).toEqual({
      cameraHeight: 'EYE_LEVEL',
      recommendedZoom: 2,
      angleHint: 'Recto',
    });

    const categories: readonly PoseCategory[] = [
      'STANDING',
      'THREE_QUARTER',
      'LEANING',
      'SEATED',
      'WALKING',
      'MIRROR',
      'SELFIE',
      'PORTRAIT',
    ];
    for (const category of categories) {
      const legacyGuide: PoseGuide = {
        ...explicitGuide,
        category,
        shotPlan: undefined,
      };
      const resolved = ShotPlanPolicy.resolveShotPlanForPose(legacyGuide);
      expect(CAMERA_HEIGHTS).toContain(resolved.cameraHeight);
      expect([1, 1.5, 2]).toContain(resolved.recommendedZoom);
    }

    expect(ShotPlanPolicy.resolveShotPlanForPose(null)).toBeNull();
  });

  it('maps recommended zoom multipliers to supported CameraZoomPreset entries cleanly', () => {
    expect(ShotPlanPolicy.getPresetForRecommendedZoom(1).id).toBe('1x');
    expect(ShotPlanPolicy.getPresetForRecommendedZoom(1.5).id).toBe('1.5x');
    expect(ShotPlanPolicy.getPresetForRecommendedZoom(2).id).toBe('2x');

    expect(
      ShotPlanPolicy.getZoomMultiplierForPreset(ShotPlanPolicy.getPresetForRecommendedZoom(1.5)),
    ).toBe(1.5);
  });

  it('covers 100% of the built-in pose catalog with explicit coherent shot plans', () => {
    const guides = PoseGuideCatalog.getAll();
    expect(guides.length).toBeGreaterThanOrEqual(50);

    for (const guide of guides) {
      expect(guide.shotPlan, `Missing explicit shotPlan on ${guide.id}`).toBeDefined();
      const plan = guide.shotPlan!;
      expect(CAMERA_HEIGHTS).toContain(plan.cameraHeight);
      expect([1, 1.5, 2]).toContain(plan.recommendedZoom);
      if (guide.category === 'PORTRAIT') {
        expect(plan.cameraHeight).toBe('EYE_LEVEL');
        expect(plan.recommendedZoom).toBe(2);
      }
    }
  });
});
