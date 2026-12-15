# Changelog

All notable changes to **PoseLens** are documented in this file.

## [0.3.0] - 2026-12-14

### Added
- Capture timer (`0s / 3s / 5s / 10s`) with cancelable viewfinder countdown and persisted studio preferences (`ExpoPreferencesAdapter`).
- Side-by-side shot comparator (`ShotComparisonPolicy` + `ShotComparisonCard`) for top `POST` and `KEEP` candidates.
- `MIRROR` and `SEATED` pose categories with 11 built-in guides and custom SVG silhouette overlays (`react-native-svg`).
- 3-step skippable studio onboarding modal (`StudioOnboardingModal`) with persisted completion state.
- Local curation session history (`SessionHistoryPolicy`, `ManageSessionHistoryUseCase`, `ExpoSessionHistoryAdapter`, `SessionHistoryModal`).

## [0.1.0] - 2026-12-14

### Added
- Clean Architecture foundation (`domain/`, `application/`, `infrastructure/`, `presentation/`) with automated static layer boundary tests.
- Pure domain models and deterministic rules (`PoseGuide`, `PoseGuideCatalog`, `CoachingFeedback`, `ShotCandidate`, `BurstValidator`, `CurationPolicy`, `CurationStats`, `SoftLightPolicy`, `ImagePayloadPolicy`).
- Application use cases (`CoachPoseSessionUseCase`, `CurateBurstUseCase`, `AdjustSoftLightUseCase`, `ManageCuratedShotUseCase`).
- Google Gemini multimodal adapters (`GeminiHttpClient`, `GeminiPoseCoachAdapter`, `GeminiPhotoCuratorAdapter`, `GeminiResponseParser`).
- Expo SDK 54 native adapters (`expo-camera`, `expo-speech`, `expo-image-manipulator`, `expo-brightness`, `expo-file-system`, `expo-media-library`, `expo-haptics`).
- Studio UI (`StudioScreen`, `CameraStudioContainer`, `PoseOverlayCanvas`, `SoftLightOverlay`, `CoachingBanner`, `BurstCurationSheet`) and GitHub Actions CI workflow.
