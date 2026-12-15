# Changelog

All notable changes to **PoseLens** are documented in this file.

## [0.1.0] - 2026-12-14

### Added
- Clean Architecture foundation (`domain/`, `application/`, `infrastructure/`, `presentation/`) with automated static layer boundary tests.
- Pure domain models and deterministic rules (`PoseGuide`, `PoseGuideCatalog`, `CoachingFeedback`, `ShotCandidate`, `BurstValidator`, `CurationPolicy`, `CurationStats`, `SoftLightPolicy`, `ImagePayloadPolicy`).
- Application use cases (`CoachPoseSessionUseCase`, `CurateBurstUseCase`, `AdjustSoftLightUseCase`, `ManageCuratedShotUseCase`).
- Google Gemini multimodal adapters (`GeminiHttpClient`, `GeminiPoseCoachAdapter`, `GeminiPhotoCuratorAdapter`, `GeminiResponseParser`).
- Expo SDK 54 native adapters (`expo-camera`, `expo-speech`, `expo-image-manipulator`, `expo-brightness`, `expo-file-system`, `expo-media-library`, `expo-haptics`).
- Studio UI (`StudioScreen`, `CameraStudioContainer`, `PoseOverlayCanvas`, `SoftLightOverlay`, `CoachingBanner`, `BurstCurationSheet`) with live viewfinder, configurable burst size (`2–8`), category filters, and gallery export/cleanup.
- GitHub Actions CI workflow (`.github/workflows/ci.yml`) running ESLint, TypeScript typecheck, and Vitest.
