import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export interface IconProps {
  readonly size?: number;
  readonly color?: string;
}

export function HeartIcon({
  size = 18,
  color = '#F4F6FA',
  filled = false,
}: IconProps & { readonly filled?: boolean }): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 20.2s-7-4.55-9.1-8.52C1.42 8.88 2.86 5.2 6.45 4.42c2.04-.44 4.18.35 5.55 2.02 1.37-1.67 3.51-2.46 5.55-2.02 3.59.78 5.03 4.46 3.55 7.26C19 15.65 12 20.2 12 20.2Z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ChevronIcon({
  direction = 'right',
  size = 18,
  color = '#F4F6FA',
}: IconProps & { readonly direction?: 'left' | 'right' | 'down' | 'up' }): React.JSX.Element {
  const pathByDirection: Record<'left' | 'right' | 'down' | 'up', string> = {
    left: 'M15 6L9 12L15 18',
    right: 'M9 6L15 12L9 18',
    down: 'M6 9L12 15L18 9',
    up: 'M6 15L12 9L18 15',
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={pathByDirection[direction]}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function FlipIcon({ size = 16, color = '#F4F6FA' }: IconProps): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 4V20M8 7L3 12L8 17V7ZM16 7L21 12L16 17V7Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CameraSwitchIcon({ size = 16, color = '#F4F6FA' }: IconProps): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M17 4L20 7L17 10M7 20L4 17L7 14"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M20 7H10.5C6.9 7 4 9.9 4 13.5M4 17H13.5C17.1 17 20 14.1 20 10.5"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function EyeIcon({
  visible = true,
  size = 16,
  color = '#F4F6FA',
}: IconProps & { readonly visible?: boolean }): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M2.5 12C4.6 8.2 8 6 12 6C16 6 19.4 8.2 21.5 12C19.4 15.8 16 18 12 18C8 18 4.6 15.8 2.5 12Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx={12} cy={12} r={2.8} stroke={color} strokeWidth={1.8} />
      {!visible ? (
        <Path d="M4 4L20 20" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      ) : null}
    </Svg>
  );
}

export function GridMarkIcon({ size = 16, color = '#F4F6FA' }: IconProps): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect
        x={4}
        y={4}
        width={16}
        height={16}
        rx={2}
        stroke={color}
        strokeWidth={1.8}
      />
      <Path
        d="M9.5 4V20M14.5 4V20M4 9.5H20M4 14.5H20"
        stroke={color}
        strokeWidth={1.4}
      />
    </Svg>
  );
}

export function ResetTransformIcon({
  size = 15,
  color = '#F4F6FA',
}: IconProps): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 9V4H9"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M4.6 8.6C6.1 5.9 8.9 4.2 12.2 4.2C16.7 4.2 20.2 7.7 20.2 12.1C20.2 16.5 16.7 20 12.2 20C8.4 20 5.3 17.4 4.5 13.8"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function FlashIcon({
  mode = 'off',
  size = 17,
  color = '#F4F6FA',
}: IconProps & { readonly mode?: 'off' | 'on' | 'auto' }): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M13 3L5.5 13.5H12L11 21L18.5 10.5H12L13 3Z"
        fill={mode === 'on' ? color : 'none'}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {mode === 'off' ? (
        <Path d="M4 4L20 20" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      ) : null}
    </Svg>
  );
}

export function TrashIcon({ size = 16, color = '#F4F6FA' }: IconProps): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 7H20M9.5 4H14.5M6.5 7L7.4 19.2C7.48 20.22 8.33 21 9.35 21H14.65C15.67 21 16.52 20.22 16.6 19.2L17.5 7"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function KeyIcon({ size = 15, color = '#F4F6FA' }: IconProps): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={8.5} cy={15} r={4.2} stroke={color} strokeWidth={1.8} />
      <Path
        d="M11.6 12L19.5 4.2M16.8 6.9L19.4 9.5M14.3 9.4L16.5 11.6"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function SearchIcon({ size = 17, color = '#A8B1C2' }: IconProps): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={11} cy={11} r={6.5} stroke={color} strokeWidth={1.8} />
      <Path
        d="M16 16L20.5 20.5"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function CloseIcon({ size = 16, color = '#F4F6FA' }: IconProps): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function TimerIcon({ size = 17, color = '#F4F6FA' }: IconProps): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={13.5} r={7.2} stroke={color} strokeWidth={1.8} />
      <Path
        d="M9.5 3.5H14.5M12 3.5V6.3M12 13.5L15 10.5"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function SoftLightIcon({ size = 17, color = '#F4F6FA' }: IconProps): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={4} stroke={color} strokeWidth={1.8} />
      <Path
        d="M12 3V5.2M12 18.8V21M3 12H5.2M18.8 12H21M5.6 5.6L7.2 7.2M16.8 16.8L18.4 18.4M18.4 5.6L16.8 7.2M7.2 16.8L5.6 18.4"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function SparkleCoachIcon({ size = 17, color = '#F4F6FA' }: IconProps): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3.5L14.1 9.9L20.5 12L14.1 14.1L12 20.5L9.9 14.1L3.5 12L9.9 9.9L12 3.5Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function SlidersIcon({ size = 17, color = '#F4F6FA' }: IconProps): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 7.5H7.5M12.5 7.5H20M4 16.5H11.5M16.5 16.5H20"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Circle cx={10} cy={7.5} r={2.3} stroke={color} strokeWidth={1.8} />
      <Circle cx={14} cy={16.5} r={2.3} stroke={color} strokeWidth={1.8} />
    </Svg>
  );
}

export function HistoryIcon({ size = 17, color = '#F4F6FA' }: IconProps): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4.5 12A7.5 7.5 0 1 0 7.1 6.3M4.5 4.5V8.2H8.2"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M12 8.2V12.2L14.8 13.8"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function GuideBookIcon({ size = 17, color = '#F4F6FA' }: IconProps): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={8.5} stroke={color} strokeWidth={1.8} />
      <Path
        d="M12 11.2V16.2M12 7.8V8.1"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function CameraFramingIcon({
  size = 16,
  color = '#F4F6FA',
}: IconProps): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 8V5.5C4 4.7 4.7 4 5.5 4H8M16 4H18.5C19.3 4 20 4.7 20 5.5V8M20 16V18.5C20 19.3 19.3 20 18.5 20H16M8 20H5.5C4.7 20 4 19.3 4 18.5V16"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M7.5 12H16.5"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      <Circle cx={12} cy={12} r={2.2} fill={color} />
    </Svg>
  );
}
