import { describe, expect, it } from 'vitest';
import {
  CAMERA_FLASH_MODES,
  CameraFlashPolicy,
  DEFAULT_CAMERA_FLASH_MODE,
} from '@domain/validation/CameraFlashPolicy';

describe('CameraFlashPolicy', () => {
  it('defines deterministic cycle order off -> auto -> on -> off', () => {
    expect(DEFAULT_CAMERA_FLASH_MODE).toBe('off');
    expect(CAMERA_FLASH_MODES).toEqual(['off', 'auto', 'on']);
    expect(CameraFlashPolicy.nextMode('off')).toBe('auto');
    expect(CameraFlashPolicy.nextMode('auto')).toBe('on');
    expect(CameraFlashPolicy.nextMode('on')).toBe('off');
  });

  it('sanitizes persisted flash mode values safely', () => {
    expect(CameraFlashPolicy.sanitize('on')).toBe('on');
    expect(CameraFlashPolicy.sanitize('auto')).toBe('auto');
    expect(CameraFlashPolicy.sanitize('off')).toBe('off');
    expect(CameraFlashPolicy.sanitize('torch')).toBe('off');
    expect(CameraFlashPolicy.sanitize(null)).toBe('off');
  });

  it('disables hardware LED flash on front camera and honors configured mode on back camera', () => {
    expect(CameraFlashPolicy.isSupportedForFacing('front')).toBe(false);
    expect(CameraFlashPolicy.isSupportedForFacing('back')).toBe(true);

    expect(CameraFlashPolicy.resolveEffectiveFlash('on', 'front')).toBe('off');
    expect(CameraFlashPolicy.resolveEffectiveFlash('auto', 'front')).toBe('off');
    expect(CameraFlashPolicy.resolveEffectiveFlash('on', 'back')).toBe('on');
    expect(CameraFlashPolicy.resolveEffectiveFlash('auto', 'back')).toBe('auto');
  });

  it('provides concise Spanish pill and accessibility labels', () => {
    expect(CameraFlashPolicy.getLabel('off', 'back')).toBe('Off');
    expect(CameraFlashPolicy.getLabel('auto', 'back')).toBe('Auto');
    expect(CameraFlashPolicy.getLabel('on', 'back')).toBe('On');
    expect(CameraFlashPolicy.getAccessibilityLabel('on', 'back')).toContain('activado');
    expect(CameraFlashPolicy.getAccessibilityLabel('on', 'front')).toContain('trasera');
  });
});
