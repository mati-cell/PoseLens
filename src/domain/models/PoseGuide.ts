import type { CameraShotPlan } from '@domain/validation/ShotPlanPolicy';

export type PoseCategory =
  | 'STANDING'
  | 'THREE_QUARTER'
  | 'LEANING'
  | 'SEATED'
  | 'WALKING'
  | 'MIRROR'
  | 'SELFIE'
  | 'PORTRAIT';

export type PoseSubjectGender = 'MALE' | 'FEMALE';

export const POSE_GUIDE_IDS = [
  'standing_pockets_stride',
  'standing_cuff_adjust',
  'standing_arms_relaxed',
  'standing_jacket_shoulder',
  'standing_both_pockets',
  'standing_hair_fix',
  'standing_jacket_put_on',
  'standing_belt_adjust',
  'standing_coffee_hold',
  'stand_kick',
  'stand_no_face',
  'stand_lean_phone',
  'leaning_wall_shoulder',
  'leaning_railing_back',
  'leaning_railing_front',
  'leaning_back_wall_cross',
  'leaning_car_or_post',
  'seated_steps_elbows',
  'seated_steps_chin',
  'seated_chair_relaxed',
  'seated_cafe_table',
  'seated_bench_wide',
  'seated_long_legs',
  'seated_crossed_look_away',
  'seated_gaze_back',
  'seated_turned_away',
  'seated_spread_out',
  'walking_side_stride',
  'walking_over_shoulder',
  'walking_towards_camera',
  'walking_sunglasses_fix',
  'mirror_classic_chest',
  'mirror_seated_low',
  'mirror_hip_casual',
  'mirror_face_hidden',
  'mirror_side_crouch',
  'mirror_back_stance',
  'mirror_hair_ruffle',
  'selfie_high_three_quarter',
  'selfie_eye_level_calm',
  'selfie_hand_chin',
  'selfie_outdoor_horizon',
  'selfie_sunglasses',
  'selfie_cap',
  'portrait_collar_adjust',
  'portrait_profile_turn',
  'portrait_arms_folded_close',
  'portrait_over_shoulder_close',
  'portrait_hand_on_cheek',
  'portrait_bored',
] as const;

export type PoseGuideId = (typeof POSE_GUIDE_IDS)[number];

export type PoseOverlayKey = PoseGuideId;

export interface PoseGuide {
  readonly id: PoseGuideId;
  readonly title: string;
  readonly category: PoseCategory;
  readonly subjectGender: PoseSubjectGender | 'UNISEX';
  readonly overlayKey: PoseOverlayKey;
  readonly subjectCue: string;
  readonly photographerCue: string;
  readonly shotPlan?: CameraShotPlan | undefined;
}
