# PoseLens

**PoseLens** is a mobile photography assistant built with Clean Architecture and TypeScript. It combines real-time pose direction, screen-based Soft Light for low-light selfies, live AI coaching powered by Google Gemini, and intelligent burst curation to help users capture and select their best shots effortlessly.

---

## Core Capabilities

- **Pose Overlays**: Clean, non-intrusive silhouette and framing guides tailored to portrait, solo, and multi-subject compositions.
- **Live AI Coach**: Real-time frame analysis and concise, actionable posture and framing cues delivered via Google Gemini and hands-free voice guidance.
- **Soft Light**: Adjustable screen fill-light with color temperature and intensity controls for balanced low-light selfies without harsh flash.
- **Best Shots Curation**: Automated burst evaluation for sequences of 2 to 10 photos, classifying each candidate into `POST`, `KEEP`, or `DELETE` with clear visual reasoning.

---

## Architecture

PoseLens is structured around **Clean Architecture** and **Ports & Adapters**, ensuring that core photography rules and AI orchestration remain completely decoupled from React Native UI and third-party SDKs.

```mermaid
flowchart TD
    P["Presentation Layer<br/>(Screens, Camera UI, Pose Overlays, Soft Light)"]
    A["Application Layer<br/>(Use Cases & Orchestration)"]
    D["Domain Layer<br/>(Entities, Rules, BurstValidator, Ports)"]
    I["Infrastructure Layer<br/>(Gemini Adapter, TTS Adapter, Camera & Storage)"]

    P --> A
    A --> D
    I --> D
```

### Layer Responsibilities

| Layer | Directory | Responsibility |
| :--- | :--- | :--- |
| **Domain** | `src/domain/` | Pure business entities (`PoseGuide`, `CoachingFeedback`, `ShotCandidate`, `CuratedShotCategory`), deterministic validation (`BurstValidator`), and service ports (`PoseCoachPort`, `PhotoCuratorPort`, `VoiceGuidancePort`). Zero external dependencies. |
| **Application** | `src/application/` | Use cases coordinating domain rules and ports (e.g., live coaching session, burst curation workflow). |
| **Infrastructure** | `src/infrastructure/` | Concrete implementations for Google Gemini API, Text-to-Speech, image normalization, and device storage. |
| **Presentation** | `src/presentation/` | Expo / React Native views, camera preview, overlays, and UI state bindings. |

---

## Tech Stack

- **Framework**: React Native + Expo (SDK 54) + TypeScript (`strict` mode)
- **Testing**: Vitest (fast unit & domain TDD suite)
- **AI & Coaching**: Google Gemini API (multimodal frame analysis & structured JSON curation)
- **Architecture**: Clean Architecture, SOLID principles, Ports & Adapters

---

## Project Structure

```text
PoseLens/
├── src/
│   ├── domain/
│   │   ├── errors/          # Explicit domain errors
│   │   ├── models/          # Entities & value objects
│   │   ├── ports/           # Service interfaces (AI, curation, voice)
│   │   └── validation/      # Deterministic domain validators
│   ├── application/         # Use cases & application services
│   ├── infrastructure/      # External adapters (Gemini, TTS, camera)
│   └── presentation/        # Mobile UI screens & components
├── tests/
│   └── domain/              # Unit tests for domain models & rules
├── .env.example             # Environment variable template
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
