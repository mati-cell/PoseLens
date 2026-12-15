# PoseLens

**PoseLens** is a mobile photography assistant built with Clean Architecture and TypeScript. It combines real-time pose direction, screen-based Soft Light for low-light selfies, live AI coaching powered by Google Gemini, and intelligent burst curation to help users capture and select their best shots effortlessly.

---

## Core Capabilities

- **Pose Overlays & Category Filters**: Rule-of-thirds viewfinder brackets and normalized landmark guides across `PORTRAIT`, `SELFIE`, `SOLO`, and `COUPLE` compositions.
- **Live AI Coach**: Real-time frame analysis with configurable polling and concise, actionable posture and framing cues powered by Google Gemini and hands-free voice guidance (`expo-speech`).
- **Soft Light**: Adjustable screen fill-light with Kelvin color temperature presets (`WARM`, `GOLDEN_HOUR`, `NEUTRAL`, `COOL`), intensity controls, and automatic device brightness synchronization.
- **Best Shots Curation**: Automated burst evaluation for sequences of 2 to 10 photos, classifying each candidate into `POST`, `KEEP`, or `DELETE` with visual thumbnails, category filters, gallery export, and batch cleanup.

---

## Architecture

PoseLens is structured around **Clean Architecture** and **Ports & Adapters**, ensuring that core photography rules and AI orchestration remain completely decoupled from React Native UI and third-party SDKs. Layer boundaries are automatically enforced by static architecture tests in CI.

```mermaid
flowchart TD
    P["Presentation Layer<br/>(StudioScreen, CameraStudioContainer, PoseOverlayCanvas, SoftLightOverlay, BurstCurationSheet)"]
    A["Application Layer<br/>(CoachPoseSessionUseCase, CurateBurstUseCase, AdjustSoftLightUseCase, ManageCuratedShotUseCase)"]
    D["Domain Layer<br/>(Entities, Policies, BurstValidator, CurationPolicy, Service Ports)"]
    I["Infrastructure Layer<br/>(Gemini Adapters, Expo Speech, Image Manipulator, Brightness, Media Library)"]

    P --> A
    A --> D
    I --> D
```

### Layer Responsibilities

| Layer | Directory | Responsibility |
| :--- | :--- | :--- |
| **Domain** | `src/domain/` | Pure business entities (`PoseGuide`, `CoachingFeedback`, `ShotCandidate`, `SoftLightConfig`), deterministic rules (`BurstValidator`, `CurationPolicy`, `SoftLightPolicy`, `ImagePayloadPolicy`), and service ports (`PoseCoachPort`, `PhotoCuratorPort`, `VoiceGuidancePort`, `PhotoLibraryPort`). Zero external dependencies. |
| **Application** | `src/application/` | Use cases coordinating domain rules and ports (`CoachPoseSessionUseCase`, `CurateBurstUseCase`, `AdjustSoftLightUseCase`, `ManageCuratedShotUseCase`). |
| **Infrastructure** | `src/infrastructure/` | Concrete adapters for Google Gemini API (`GeminiHttpClient`, `GeminiPoseCoachAdapter`, `GeminiPhotoCuratorAdapter`, `GeminiResponseParser`), `expo-speech`, `expo-image-manipulator`, `expo-brightness`, `expo-file-system`, and `expo-media-library`. |
| **Presentation** | `src/presentation/` | Expo / React Native views, live camera viewfinder container, pose overlays, Soft Light frame, and burst curation sheet. |

---

## Tech Stack

- **Framework**: React Native + Expo (SDK 54) + TypeScript (`strict` mode)
- **Native Modules**: `expo-camera`, `expo-speech`, `expo-image-manipulator`, `expo-brightness`, `expo-file-system`, `expo-media-library`, `expo-haptics`, `react-native-svg`
- **Testing & Quality**: Vitest (88 unit, integration & architecture boundary tests), ESLint, TypeScript strict checks, GitHub Actions CI
- **AI & Coaching**: Google Gemini API (multimodal frame analysis & structured JSON curation)
- **Architecture**: Clean Architecture, SOLID principles, Ports & Adapters

---

## Project Structure

```text
PoseLens/
├── .github/workflows/ci.yml # Automated CI (typecheck + unit & boundary tests)
├── App.tsx                  # Root application shell
├── index.ts                 # Expo root component registration
├── src/
│   ├── domain/              # Pure models, errors, ports, and deterministic policies
│   ├── application/         # Use cases & orchestration services
│   ├── infrastructure/      # Gemini HTTP/JSON adapters, Expo drivers & composition root
│   └── presentation/        # Design tokens, screens & studio UI components
├── tests/
│   ├── architecture/        # Static Clean Architecture dependency boundary tests
│   ├── domain/              # Unit tests for domain models, validators & policies
│   ├── application/         # Unit tests for application use cases
│   └── infrastructure/      # Unit tests for Gemini parser & Expo adapters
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
- A Google Gemini API key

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

4. **Run tests & type checks**

   ```bash
   npm test
   npm run typecheck
   ```

5. **Start the Expo development server**

   ```bash
   npm start
   ```

---

## Author

**Matías Ribco**
