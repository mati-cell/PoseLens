import type { ImageSourcePropType } from 'react-native';
import type { PoseOverlayKey } from '@domain/index';
import leaningBackWallCross from '../../../assets/poses/leaning_back_wall_cross.png';
import leaningCarOrPost from '../../../assets/poses/leaning_car_or_post.png';
import leaningRailingBack from '../../../assets/poses/leaning_railing_back.png';
import leaningRailingFront from '../../../assets/poses/leaning_railing_front.png';
import leaningWallShoulder from '../../../assets/poses/leaning_wall_shoulder.png';
import mirrorBackStance from '../../../assets/poses/mirror_back_stance.png';
import mirrorClassicChest from '../../../assets/poses/mirror_classic_chest.png';
import mirrorFaceHidden from '../../../assets/poses/mirror_face_hidden.png';
import mirrorHairRuffle from '../../../assets/poses/mirror_hair_ruffle.png';
import mirrorHipCasual from '../../../assets/poses/mirror_hip_casual.png';
import mirrorSeatedLow from '../../../assets/poses/mirror_seated_low.png';
import mirrorSideCrouch from '../../../assets/poses/mirror_side_crouch.png';
import portraitArmsFoldedClose from '../../../assets/poses/portrait_arms_folded_close.png';
import portraitBored from '../../../assets/poses/portrait_bored.png';
import portraitCollarAdjust from '../../../assets/poses/portrait_collar_adjust.png';
import portraitHandOnCheek from '../../../assets/poses/portrait_hand_on_cheek.png';
import portraitOverShoulderClose from '../../../assets/poses/portrait_over_shoulder_close.png';
import portraitProfileTurn from '../../../assets/poses/portrait_profile_turn.png';
import seatedBenchWide from '../../../assets/poses/seated_bench_wide.png';
import seatedCafeTable from '../../../assets/poses/seated_cafe_table.png';
import seatedChairRelaxed from '../../../assets/poses/seated_chair_relaxed.png';
import seatedCrossedLookAway from '../../../assets/poses/seated_crossed_look_away.png';
import seatedGazeBack from '../../../assets/poses/seated_gaze_back.png';
import seatedLongLegs from '../../../assets/poses/seated_long_legs.png';
import seatedSpreadOut from '../../../assets/poses/seated_spread_out.png';
import seatedStepsChin from '../../../assets/poses/seated_steps_chin.png';
import seatedStepsElbows from '../../../assets/poses/seated_steps_elbows.png';
import seatedTurnedAway from '../../../assets/poses/seated_turned_away.png';
import selfieCap from '../../../assets/poses/selfie_cap.png';
import selfieEyeLevelCalm from '../../../assets/poses/selfie_eye_level_calm.png';
import selfieHandChin from '../../../assets/poses/selfie_hand_chin.png';
import selfieHighThreeQuarter from '../../../assets/poses/selfie_high_three_quarter.png';
import selfieOutdoorHorizon from '../../../assets/poses/selfie_outdoor_horizon.png';
import selfieSunglasses from '../../../assets/poses/selfie_sunglasses.png';
import standKick from '../../../assets/poses/stand_kick.png';
import standLeanPhone from '../../../assets/poses/stand_lean_phone.png';
import standNoFace from '../../../assets/poses/stand_no_face.png';
import standingArmsRelaxed from '../../../assets/poses/standing_arms_relaxed.png';
import standingBeltAdjust from '../../../assets/poses/standing_belt_adjust.png';
import standingBothPockets from '../../../assets/poses/standing_both_pockets.png';
import standingCoffeeHold from '../../../assets/poses/standing_coffee_hold.png';
import standingCuffAdjust from '../../../assets/poses/standing_cuff_adjust.png';
import standingHairFix from '../../../assets/poses/standing_hair_fix.png';
import standingJacketPutOn from '../../../assets/poses/standing_jacket_put_on.png';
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
  standing_jacket_put_on: standingJacketPutOn,
  standing_belt_adjust: standingBeltAdjust,
  standing_coffee_hold: standingCoffeeHold,
  stand_kick: standKick,
  stand_no_face: standNoFace,
  stand_lean_phone: standLeanPhone,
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
  seated_long_legs: seatedLongLegs,
  seated_crossed_look_away: seatedCrossedLookAway,
  seated_gaze_back: seatedGazeBack,
  seated_turned_away: seatedTurnedAway,
  seated_spread_out: seatedSpreadOut,
  walking_side_stride: walkingSideStride,
  walking_over_shoulder: walkingOverShoulder,
  walking_towards_camera: walkingTowardsCamera,
  walking_sunglasses_fix: walkingSunglassesFix,
  mirror_classic_chest: mirrorClassicChest,
  mirror_seated_low: mirrorSeatedLow,
  mirror_hip_casual: mirrorHipCasual,
  mirror_face_hidden: mirrorFaceHidden,
  mirror_side_crouch: mirrorSideCrouch,
  mirror_back_stance: mirrorBackStance,
  mirror_hair_ruffle: mirrorHairRuffle,
  selfie_high_three_quarter: selfieHighThreeQuarter,
  selfie_eye_level_calm: selfieEyeLevelCalm,
  selfie_hand_chin: selfieHandChin,
  selfie_outdoor_horizon: selfieOutdoorHorizon,
  selfie_sunglasses: selfieSunglasses,
  selfie_cap: selfieCap,
  portrait_collar_adjust: portraitCollarAdjust,
  portrait_profile_turn: portraitProfileTurn,
  portrait_arms_folded_close: portraitArmsFoldedClose,
  portrait_over_shoulder_close: portraitOverShoulderClose,
  portrait_hand_on_cheek: portraitHandOnCheek,
  portrait_bored: portraitBored,
};
