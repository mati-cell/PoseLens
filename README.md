# PoseLens

**PoseLens** (`v1.2.0`) is a mobile pose-direction studio and photography assistant built with Clean Architecture and TypeScript. It centers capture around a curated **50-pose** visual mannequin catalog overlaid transparently on a live camera viewfinder, paired with fast pose search, grouped top HUD controls, a configurable intervalometer timer, smart per-pose shot height & zoom guidance, a continuous tactile opacity dial, `3×3` composition grid, hardware rear flash, native horizon level, screen-based Soft Light, quick pinch-to-zoom shot review with pose comparison, optional Gemini live coaching, and intelligent burst curation (`POST` / `KEEP` / `DELETE`).

---

## Core Capabilities

- **50-Pose Male Visual Catalog & `3/4` Category**: Curated guide library across **8 categories** (`STANDING` · 6, `THREE_QUARTER` · 6, `LEANING` · 5, `SEATED` · 10, `WALKING` · 4, `MIRROR` · 7, `SELFIE` · 6, `PORTRAIT` · 6), rendered in a unified matte warm-ivory sculptural mannequin style (`540×960` px RGBA, transparent background) with subtle slate-gray architectural props where appropriate.
- **Fast Search & Redesigned `PosePickerModal`**: Instant diacritic-insensitive search (`PoseSearchPolicy`), quick suggestion chips, category/favorites tabs, and minimalist 2-column mannequin cards.
- **Compact iOS-Style HUD & Shot Plan Alignment**: Grouped translucent top HUD capsule (`StudioTopHudBar`) paired with `StudioToolsModal` for secondary controls, an animated iPhone-style shutter button with `expo-haptics`, camera zoom presets (`1×`, `1.5×`, `2×`), and per-pose camera height & zoom guidance (`ShotPlanPolicy`) with a one-tap alignment pill.
- **Integrated Timer & Intervalometer**: Select capture countdown delay alongside automated multi-shot interval sequences (`IntervalometerPolicy`, `TimerSettingsModal`) designed for solo and tripod shooting.
- **Tactile Opacity Dial (`15%–85%`)**: Minimalist continuous horizontal ruler (`OpacityDialControl`) in `5%` quantized haptic steps with highlighted `20% / 45% / 70%` reference marks, live tabular readout, and one-tap preset cycling—compatible with persisted `StudioPreferences`.
- **Optional `3×3` Rule-of-Thirds Grid & Clean Preview**: Lightweight hairline `CompositionGridOverlay` (`rgba(255, 255, 255, 0.28)`), persisted cleanly via `showCompositionGrid` (`false` by default) and automatically hidden together with all studio controls on a single-tap Clean Preview toggle (`StudioChromeVisibilityPolicy`, Reduce Motion aware).
- **Hardware Rear Flash & Horizon Level Indicator**: Rear flash cycling (`Off` / `Auto` / `On`, automatic `off` fallback on front camera via `CameraFlashPolicy`) and a live `expo-sensors` roll horizon level (`HorizonLevelIndicator`, low-pass smoothing, single haptic cue within `±1.5°`, `AppState`-aware lifecycle).
- **Direct Overlay Gestures (`Drag & Pinch` + `Reset`)**: Smooth one-finger pan and two-finger pinch scaling (`0.6×–1.8×`) with safe viewport clamping, mirror-invariant horizontal drag (`overlayMirrored`), double-tap reset, contextual `Reset` pill, previous/next category arrows, collapsible `subjectCue`/`photographerCue` chip, and persisted favorites (`favoritePoseIds`).
- **Quick Last-Shot Review (`Pinch-to-Zoom` & Pose Compare)**: Bottom-left floating thumbnail of the latest single shot opens `LastShotReviewModal` with pinch-to-zoom (`1×–4×`), bounded panning, double-tap `2.5×` toggle, a translucent **`Pose`** overlay comparison toggle respecting capture mirror orientation, Reduce Motion support, and two-step discard confirmation.
- **On-Demand AI Coach, Soft Light & Runtime API Key**: Optional Google Gemini live framing coaching (`expo-speech`) and automated 2–10 photo burst curation (`POST` / `KEEP` / `DELETE`), with an in-app **`Clave IA`** settings modal (`GeminiKeyModal`) so PoseLens always launches straight into the camera and users can paste their own Gemini API key locally at any time, paired with Soft Light presets (`WARM`, `GOLDEN_HOUR`, `NEUTRAL`, `COOL`) synced via `expo-brightness`.

---

## Architecture

PoseLens is structured around **Clean Architecture** and **Ports & Adapters**, ensuring that domain policies and application orchestration remain decoupled from React Native UI and Expo/Gemini SDKs. Dependency boundaries and overlay asset integrity are enforced automatically by static Vitest checks.

```mermaid
flowchart TD
    P["Presentation Layer<br/>(StudioScreen, CameraStudioContainer, StudioTopHudBar, StudioToolsModal, TimerSettingsModal, PoseOverlayCanvas, OpacityDialControl, CompositionGridOverlay, HorizonLevelIndicator, GeminiKeyModal, LastShotReviewModal, PosePickerModal, BurstCurationSheet)"]
    A["Application Layer<br/>(ManageStudioPreferencesUseCase, ManageGeminiKeyUseCase, CoachPoseSessionUseCase, CurateBurstUseCase, AdjustSoftLightUseCase, ManageCuratedShotUseCase, ManageSessionHistoryUseCase)"]
    D["Domain Layer<br/>(PoseGuideCatalog, StudioPreferences, PoseSearchPolicy, ShotPlanPolicy, IntervalometerPolicy, GeminiKeyPolicy, OverlayOpacityDialPolicy, OverlayTransformPolicy, StudioChromeVisibilityPolicy, HorizonLevelPolicy, CameraFlashPolicy, LastShotReviewPolicy, LastShotZoomPolicy, BurstValidator, CurationPolicy)"]
    I["Infrastructure Layer<br/>(Gemini Adapters, ExpoPreferencesAdapter, ExpoGeminiKeyStorageAdapter, ExpoAccelerometerAdapter, ExpoHapticsAdapter, ExpoImageNormalizerAdapter, ExpoSpeech, ExpoBrightness, MediaLibrary)"]

    P --> A
    A --> D
    I --> D
```

### Layer Responsibilities

| Layer | Directory | Responsibility |
| :--- | :--- | :--- |
| **Domain** | `src/domain/` | Pure entities (`PoseGuide`, `PoseGuideCatalog`, `StudioPreferences`, `CoachingFeedback`, `ShotCandidate`, `SoftLightConfig`), deterministic validation policies (`PoseSearchPolicy`, `ShotPlanPolicy`, `IntervalometerPolicy`, `GeminiKeyPolicy`, `OverlayOpacityDialPolicy`, `OverlayTransformPolicy`, `OverlayDisplayPolicy`, `StudioChromeVisibilityPolicy`, `HorizonLevelPolicy`, `CameraFlashPolicy`, `LastShotReviewPolicy`, `LastShotZoomPolicy`, `FavoritePosesPolicy`, `PoseNavigationPolicy`, `CameraZoomPolicy`, `BurstValidator`, `CurationPolicy`, `SoftLightPolicy`, `ImagePayloadPolicy`), and service ports. Zero external framework dependencies. |
| **Application** | `src/application/` | Use cases coordinating domain policies and ports (`ManageStudioPreferencesUseCase`, `ManageGeminiKeyUseCase`, `CoachPoseSessionUseCase`, `CurateBurstUseCase`, `AdjustSoftLightUseCase`, `ManageCuratedShotUseCase`, `ManageSessionHistoryUseCase`). |
| **Infrastructure** | `src/infrastructure/` | Concrete adapters for Google Gemini (`GeminiHttpClient`, `GeminiPoseCoachAdapter`, `GeminiPhotoCuratorAdapter`, `GeminiResponseParser`), `expo-sensors`, `expo-file-system`, `expo-media-library`, `expo-image-manipulator`, `expo-brightness`, `expo-speech`, and `expo-haptics`. |
| **Presentation** | `src/presentation/` | Design tokens, SVG icons (`StudioIcons`), camera container (`CameraStudioContainer`), iOS-inspired `StudioScreen`, `StudioTopHudBar`, `StudioToolsModal`, `TimerSettingsModal`, tactile `PoseOverlayCanvas`, `OpacityDialControl`, `CompositionGridOverlay`, `HorizonLevelIndicator`, `GeminiKeyModal`, `LastShotReviewModal`, `PosePickerModal`, `SoftLightOverlay`, `SessionHistoryModal`, and `BurstCurationSheet`. |

---

## Tech Stack

- **Framework**: React Native + Expo (SDK 54) + TypeScript (`strict` & `exactOptionalPropertyTypes` enabled)
- **Native Modules**: `expo-camera`, `expo-sensors`, `expo-haptics`, `expo-speech`, `expo-image-manipulator`, `expo-brightness`, `expo-file-system`, `expo-media-library`, `react-native-svg`
- **Testing & Quality**: Vitest (**51 test files / 177 unit, integration & architecture boundary tests**), ESLint, TypeScript checks, Android bundle export verification
- **AI & Curation**: Google Gemini API (multimodal frame analysis & structured JSON burst curation)
- **Architecture**: Clean Architecture, SOLID principles, Selective TDD (Red → Green → Refactor)

---

## Project Structure

```text
PoseLens/
├── assets/poses/            # 50 transparent RGBA mannequin overlays (540×960 px)
├── .github/workflows/ci.yml # Automated CI (lint + typecheck + vitest)
├── eas.json                 # EAS Build profiles (preview APK & production AAB)
├── App.tsx                  # Root application shell
├── index.ts                 # Expo root component registration
├── src/
│   ├── domain/              # Pure models, errors, ports, and deterministic policies
│   ├── application/         # Use cases & orchestration services
│   ├── infrastructure/      # Gemini HTTP/JSON adapters, Expo drivers & composition root
│   └── presentation/        # Design tokens, SVG icons, screens & studio UI components
├── tests/
│   ├── architecture/        # LayerBoundaries & OverlayAssetsIntegrity suite
│   ├── domain/              # Strict TDD unit tests for domain models & policies
│   ├── application/         # Unit tests for application use cases
│   ├── infrastructure/      # Unit tests for Gemini parser & Expo adapters
│   └── integration/         # End-to-end pipeline verification tests
├── .env.example             # Environment variable template
├── app.json                 # Expo metadata, Android package & minimal permissions
├── tsconfig.json
├── vitest.config.ts
└── package.json
```

---

## Getting Started

### Prerequisites

- Node.js `>= 20`
- npm `>= 10`
- A Google Gemini API key (optional — required only for Live AI Coach & Best Shots curation; configurable directly inside the app on mobile or via `.env` during development)

### Local Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/mati-cell/PoseLens.git
   cd PoseLens
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Update `.env` with your `EXPO_PUBLIC_GEMINI_API_KEY`.

4. **Run tests, lint & type checks**

   ```bash
   npm run lint
   npm run typecheck
   npm test
   ```

5. **Start the Expo development server**

   ```bash
   npm start
   ```

---

## Building the Android APK (`EAS Build`)

PoseLens includes [eas.json](eas.json) configured for internal `.apk` distribution under `build.preview` (Android package `com.matiasribco.poselens`, version `1.2.0`, `versionCode 3`).

1. **Install and sign in to EAS CLI**

   ```bash
   npm install -g eas-cli
   eas login
   ```

2. **Link your Expo project on the first build**

   ```bash
   eas init
   ```

   *(Optional)* To enable Gemini Live Coach and Best Shots in compiled builds, configure `EXPO_PUBLIC_GEMINI_API_KEY` as an EAS environment variable in your dashboard or CLI before building.

3. **Compile the installable Android APK**

   ```bash
   eas build -p android --profile preview
   ```

   When the build finishes, download and install the generated `.apk` directly on your Android device (for Play Store `.aab` builds, use `--profile production`).

---

## Author

**Matías Ribco**
