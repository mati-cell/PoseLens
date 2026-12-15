import type { ImageSourcePropType } from 'react-native';
import type { PoseOverlayKey } from '@domain/index';
import portraitClassic from '../../../assets/poses/portrait_classic.png';
import seatedRelaxed from '../../../assets/poses/seated_relaxed.png';
import selfieAngle from '../../../assets/poses/selfie_angle.png';
import walkingEditorial from '../../../assets/poses/walking_editorial.png';

export const POSE_OVERLAY_ASSETS: Record<PoseOverlayKey, ImageSourcePropType> = {
  portrait_classic: portraitClassic,
  selfie_angle: selfieAngle,
  seated_relaxed: seatedRelaxed,
  walking_editorial: walkingEditorial,
};
