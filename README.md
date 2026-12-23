# PoseLens

**PoseLens** is a mobile pose-direction studio and photography assistant built with Clean Architecture and TypeScript. It centers capture around a curated 32-pose visual mannequin catalog overlaid transparently on a live viewfinder, paired with tactile overlay gestures, a native horizon level, screen-based Soft Light, hardware rear flash, quick last-shot review, optional Gemini live coaching, and intelligent burst curation (`POST` / `KEEP` / `DELETE`).

---

## Core Capabilities

- **32-Pose Male Visual Catalog & Overlays**: Curated guide library across 7 categories (`PORTRAIT` · 4, `STANDING` · 6, `LEANING` · 5, `SEATED` · 5, `WALKING` · 4, `MIRROR` · 4, `SELFIE` · 4), each paired with a unified matte warm-ivory sculptural mannequin transparent overlay (`540×960` px RGBA) and subtle slate-gray architectural support references where needed.
- **iOS-Style Minimalist Camera Studio**: Edge-to-edge viewfinder with floating dark translucent pills (`rgba(15, 15, 18, 0.62)` and hairline borders), an animated iPhone-style shutter with `expo-haptics` feedback, camera zoom selector (`1×`, `1.5×`, `2×`), rear hardware flash cycle (`Off` / `Auto` / `On`), quick opacity presets (`20% | 45% | 70%`), horizontal mirroring, rule-of-thirds grid, and capture countdown timer (`0s`, `3s`, `5s`, `10s`).
- **Tactile Overlay Gestures (`Drag & Pinch` + `Reset`)**: Smooth one-finger pan and two-finger pinch scaling directly on the pose guide with viewport-safe clamping (`0.6×–1.8×`), mirror-invariant screen drag (`overlayMirrored`), double-tap or contextual floating `Reset` button, and automatic reset when switching poses.
- **Clean Preview Mode & Horizon Level**: Single-tap clean viewfinder mode hides all floating controls cleanly (`Reduce Motion` aware), while an `expo-sensors` roll horizon indicator centers composition with gentle haptic feedback when level.
- **Quick Last-Shot Review & In-Viewfinder Navigation**: Instant thumbnail pill of the last captured shot opens a full-screen preview modal with quick discard confirmation, alongside previous/next category arrows, collapsible `subjectCue`/`photographerCue`, and persistent `favoritePoseIds` with a dedicated `Favoritas` filter.
- **On-Demand AI Coach & Soft Light**: Optional live framing coaching powered by Google Gemini with hands-free voice guidance (`expo-speech`) and adjustable screen fill-light presets (`WARM`, `GOLDEN_HOUR`, `NEUTRAL`, `COOL`) synced with device brightness.
- **Best Shots Burst Curation**: Automated burst evaluation for sequences of 2 to 10 photos, classifying each shot into `POST`, `KEEP`, or `DELETE` with gallery save/discard actions and session history tracking.

---

## Architecture

PoseLens is structured around **Clean Architecture** and **Ports & Adapters**, ensuring that domain policies and application orchestration remain completely decoupled from React Native UI and Expo/Gemini SDKs. Dependency boundaries and overlay asset integrity are enforced automatically by static Vitest checks.

```mermaid
flowchart TD
    P["Presentation Layer<br/>(StudioScreen, CameraStudioContainer, PoseOverlayCanvas, PosePickerModal, HorizonLevelIndicator, LastShotReviewModal, SoftLightOverlay, BurstCurationSheet)"]
    A["Application Layer<br/>(ManageStudioPreferencesUseCase, CoachPoseSessionUseCase, CurateBurstUseCase, AdjustSoftLightUseCase, ManageCuratedShotUseCase, ManageSessionHistoryUseCase)"]
    D["Domain Layer<br/>(PoseGuideCatalog, StudioPreferences, OverlayTransformPolicy, StudioChromeVisibilityPolicy, HorizonLevelPolicy, CameraFlashPolicy, LastShotReviewPolicy, BurstValidator, CurationPolicy)"]
    I["Infrastructure Layer<br/>(Gemini Adapters, ExpoPreferencesAdapter, ExpoAccelerometerAdapter, ExpoHapticsAdapter, ExpoImageNormalizerAdapter, ExpoSpeech, ExpoBrightness, MediaLibrary)"]

    P --> A
    A --> D
    I --> D
```

### Layer Responsibilities

| Layer | Directory | Responsibility |
| :--- | :--- | :--- |
| **Domain** | `src/domain/` | Pure business entities (`PoseGuide`, `PoseGuideCatalog`, `StudioPreferences`, `CoachingFeedback`, `ShotCandidate`, `SoftLightConfig`), deterministic validation policies (`OverlayTransformPolicy`, `OverlayDisplayPolicy`, `StudioChromeVisibilityPolicy`, `HorizonLevelPolicy`, `CameraFlashPolicy`, `LastShotReviewPolicy`, `FavoritePosesPolicy`, `PoseNavigationPolicy`, `CameraZoomPolicy`, `BurstValidator`, `CurationPolicy`, `SoftLightPolicy`, `ImagePayloadPolicy`), and service ports. Zero external framework dependencies. |
| **Application** | `src/application/` | Use cases coordinating domain policies and ports (`ManageStudioPreferencesUseCase`, `CoachPoseSessionUseCase`, `CurateBurstUseCase`, `AdjustSoftLightUseCase`, `ManageCuratedShotUseCase`, `ManageSessionHistoryUseCase`). |
| **Infrastructure** | `src/infrastructure/` | Concrete adapters for Google Gemini (`GeminiHttpClient`, `GeminiPoseCoachAdapter`, `GeminiPhotoCuratorAdapter`, `GeminiResponseParser`), `expo-sensors`, `expo-file-system`, `expo-media-library`, `expo-image-manipulator`, `expo-brightness`, `expo-speech`, and `expo-haptics`. |
| **Presentation** | `src/presentation/` | Design tokens, SVG icons (`StudioIcons`), camera container (`CameraStudioContainer`), iOS-inspired `StudioScreen`, tactile `PoseOverlayCanvas`, `HorizonLevelIndicator`, `LastShotReviewModal`, `PosePickerModal`, `SoftLightOverlay`, `SessionHistoryModal`, and `BurstCurationSheet`. |

---

## Tech Stack

- **Framework**: React Native + Expo (SDK 54) + TypeScript (`strict` & `exactOptionalPropertyTypes` enabled)
- **Native Modules**: `expo-camera`, `expo-sensors`, `expo-haptics`, `expo-speech`, `expo-image-manipulator`, `expo-brightness`, `expo-file-system`, `expo-media-library`, `react-native-svg`
- **Testing & Quality**: Vitest (43 test files / 137 unit, integration & architecture boundary tests), ESLint, TypeScript checks, Android bundle export verification
- **AI & Curation**: Google Gemini API (multimodal frame analysis & structured JSON burst curation)
- **Architecture**: Clean Architecture, SOLID principles, Selective TDD (Red → Green → Refactor)

---

## Project Structure

```text
PoseLens/
├── assets/poses/            # 32 transparent RGBA mannequin overlays (540×960 px)
├── .github/workflows/ci.yml # Automated CI (typecheck + unit & boundary tests)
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
├── app.json
├── tsconfig.json
├── vitest.config.ts
└── package.json
```

---

## Getting Started

### Prerequisites

- Node.js `>= 20`
- npm `>= 10`
- A Google Gemini API key (required for optional Live AI Coach & Best Shots curation)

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

## Author

**Matías Ribco**
