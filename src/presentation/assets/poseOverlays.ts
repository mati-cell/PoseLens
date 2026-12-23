import type { ImageSourcePropType } from 'react-native';
import type { PoseOverlayKey } from '@domain/index';
import leaningBackWallCross from '../../../assets/poses/leaning_back_wall_cross.png';
import leaningCarOrPost from '../../../assets/poses/leaning_car_or_post.png';
import leaningRailingBack from '../../../assets/poses/leaning_railing_back.png';
import leaningRailingFront from '../../../assets/poses/leaning_railing_front.png';
import leaningWallShoulder from '../../../assets/poses/leaning_wall_shoulder.png';
import mirrorClassicChest from '../../../assets/poses/mirror_classic_chest.png';
import mirrorFaceHidden from '../../../assets/poses/mirror_face_hidden.png';
import mirrorHipCasual from '../../../assets/poses/mirror_hip_casual.png';
import mirrorSeatedLow from '../../../assets/poses/mirror_seated_low.png';
import portraitArmsFoldedClose from '../../../assets/poses/portrait_arms_folded_close.png';
import portraitCollarAdjust from '../../../assets/poses/portrait_collar_adjust.png';
import portraitOverShoulderClose from '../../../assets/poses/portrait_over_shoulder_close.png';
import portraitProfileTurn from '../../../assets/poses/portrait_profile_turn.png';
import seatedBenchWide from '../../../assets/poses/seated_bench_wide.png';
import seatedCafeTable from '../../../assets/poses/seated_cafe_table.png';
import seatedChairRelaxed from '../../../assets/poses/seated_chair_relaxed.png';
import seatedStepsChin from '../../../assets/poses/seated_steps_chin.png';
import seatedStepsElbows from '../../../assets/poses/seated_steps_elbows.png';
import selfieEyeLevelCalm from '../../../assets/poses/selfie_eye_level_calm.png';
import selfieHandChin from '../../../assets/poses/selfie_hand_chin.png';
import selfieHighThreeQuarter from '../../../assets/poses/selfie_high_three_quarter.png';
import selfieOutdoorHorizon from '../../../assets/poses/selfie_outdoor_horizon.png';
import standingArmsRelaxed from '../../../assets/poses/standing_arms_relaxed.png';
import standingBothPockets from '../../../assets/poses/standing_both_pockets.png';
import standingCuffAdjust from '../../../assets/poses/standing_cuff_adjust.png';
import standingHairFix from '../../../assets/poses/standing_hair_fix.png';
import standingJacketShoulder from '../../../assets/poses/standing_jacket_shoulder.png';
import standingPocketsStride from '../../../assets/poses/standing_pockets_stride.png';
import walkingOverShoulder from '../../../assets/poses/walking_over_shoulder.png';
import walkingSideStride from '../../../assets/poses/walking_side_stride.png';
import walkingSunglassesFix from '../../../assets/poses/walking_sunglasses_fix.png';
import walkingTowardsCamera from '../../../assets/poses/walking_towards_camera.png';

export const POSE_OVERLAY_ASSETS: Record<PoseOverlayKey, ImageSourcePropType> = {
  standing_pockets_stride: standingPocketsStride,
  standing_cuff_adjust: standingCuffAdjust,
  standing_arms_relaxed: standingArmsRelaxed,
  standing_jacket_shoulder: standingJacketShoulder,
  standing_both_pockets: standingBothPockets,
  standing_hair_fix: standingHairFix,
  leaning_wall_shoulder: leaningWallShoulder,
  leaning_railing_back: leaningRailingBack,
  leaning_railing_front: leaningRailingFront,
  leaning_back_wall_cross: leaningBackWallCross,
  leaning_car_or_post: leaningCarOrPost,
  seated_steps_elbows: seatedStepsElbows,
  seated_steps_chin: seatedStepsChin,
  seated_chair_relaxed: seatedChairRelaxed,
  seated_cafe_table: seatedCafeTable,
  seated_bench_wide: seatedBenchWide,
  walking_side_stride: walkingSideStride,
  walking_over_shoulder: walkingOverShoulder,
  walking_towards_camera: walkingTowardsCamera,
  walking_sunglasses_fix: walkingSunglassesFix,
  mirror_classic_chest: mirrorClassicChest,
  mirror_seated_low: mirrorSeatedLow,
  mirror_hip_casual: mirrorHipCasual,
  mirror_face_hidden: mirrorFaceHidden,
  selfie_high_three_quarter: selfieHighThreeQuarter,
  selfie_eye_level_calm: selfieEyeLevelCalm,
  selfie_hand_chin: selfieHandChin,
  selfie_outdoor_horizon: selfieOutdoorHorizon,
  portrait_collar_adjust: portraitCollarAdjust,
  portrait_profile_turn: portraitProfileTurn,
  portrait_arms_folded_close: portraitArmsFoldedClose,
  portrait_over_shoulder_close: portraitOverShoulderClose,
};
