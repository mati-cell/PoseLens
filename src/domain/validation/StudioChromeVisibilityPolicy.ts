export interface StudioChromeVisibilityTriggers {
  readonly posePickerOpen?: boolean | undefined;
  readonly countdownActive?: boolean | undefined;
  readonly isCapturing?: boolean | undefined;
}

export const DEFAULT_CONTROLS_VISIBLE = true;

/**
 * Pure domain rules for toggling clean viewfinder preview while keeping critical actions accessible.
 */
export const StudioChromeVisibilityPolicy = {
  toggleControlsVisibility(current: boolean): boolean {
    return !current;
  },

  shouldForceControlsVisible(triggers: StudioChromeVisibilityTriggers): boolean {
    return Boolean(triggers.posePickerOpen || triggers.countdownActive || triggers.isCapturing);
  },

  ensureVisibleOnAction(
    current: boolean,
    triggers: StudioChromeVisibilityTriggers,
  ): boolean {
    if (StudioChromeVisibilityPolicy.shouldForceControlsVisible(triggers)) {
      return true;
    }
    return current;
  },

  resolveEffectiveVisibility(
    controlsVisible: boolean,
    triggers: StudioChromeVisibilityTriggers,
  ): boolean {
    return StudioChromeVisibilityPolicy.ensureVisibleOnAction(controlsVisible, triggers);
  },
};
