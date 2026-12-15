import React from 'react';
import { StyleSheet, View } from 'react-native';
import { type SoftLightConfig, SoftLightPolicy } from '@domain/index';

export interface SoftLightOverlayProps {
  readonly config: SoftLightConfig;
}

export function SoftLightOverlay({ config }: SoftLightOverlayProps): React.JSX.Element | null {
  if (!config.enabled || config.intensity <= 0) {
    return null;
  }

  const tintHex = SoftLightPolicy.resolveTintHex(config.colorTemperatureKelvin);
  const borderWidth = Math.round(18 + config.intensity * 34);
  const opacity = 0.25 + config.intensity * 0.65;

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      style={[
        StyleSheet.absoluteFillObject,
        styles.frame,
        {
          borderColor: tintHex,
          borderWidth,
          opacity,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: 24,
  },
});
