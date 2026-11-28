# 📊 CookWave: Development Status & Roadmap Living Document

> **MANDATORY MAINTENANCE PROTOCOL:**
> This document is the living, canonical single source of truth for the development status of CookWave.
> **Rule:** Every developer and AI assistant working on CookWave **MUST review and update this document with each and every improvement, architectural modification, bugfix, or milestone transition.**
> Any completed feature must be shifted from "In Progress/Planned" to "Completed", and any newly discovered technical debt or requirements must be logged immediately.

---

## 📍 Current Status Overview

- **Current Version:** `1.1.0-prototype`
- **Current Stage:** **Stage 1 (Core Multimodal Engine & Codebase Stabilization) — COMPLETED & CLEANED UP**
- **Next Phase:** **Stage 2 (Node.js + Supabase Backend Integration & Native Kitchen Sensors)**
- **Type Safety Health:** `100%` passing (`tsc --noEmit` zero diagnostics)
- **Target Platforms:** iOS, Android, Tablet (Kitchen Counter Mounts)
- **Locked Tech Stack:**
  - **Mobile App:** React Native (`0.88.1`), Expo SDK (`~58.0.22`), React (`19.3.0`), TypeScript (`~6.0.3`), Expo Speech, Expo Haptics, AsyncStorage, Lucide Icons
  - **Backend API (Stage 2):** Node.js + Express (TypeScript REST API for recipe catalog, Schema.org importing, and sync orchestration)
  - **Database & Auth (Stage 2):** Supabase (PostgreSQL, Supabase Auth, Row-Level Security, Storage)

---

## 🏗️ Target System Architecture (React Native + Node.js + Supabase)

```mermaid
flowchart LR
    RN["React Native Mobile App<br/>(Expo, Voice, Gestures, Timers, AsyncStorage)"]
    API["Node.js + Express API<br/>(Recipe Catalog, URL Importer, Sync)"]
    SB["Supabase Platform<br/>(PostgreSQL, Auth, Storage, RLS)"]

    RN -->|"HTTPS REST + Offline Cache"| API
    RN -->|"Auth Session & Realtime Sync"| SB
    API -->|"Service Client / SQL Queries"| SB
```

---

## 🗺️ Development Chain & Stages

CookWave follows an HCI-first (Human-Computer Interaction) phased delivery lifecycle tailored specifically for messy, high-cognitive-load kitchen environments.

```mermaid
flowchart LR
    S0["Stage 0: HCI Spec & PRD"] --> S1["Stage 1: Core Prototype & Cleanup"]
    S1 --> S2["Stage 2: Node.js + Supabase & Native Sensors"]
    S2 --> S3["Stage 3: Ambient UI & Tablet Modes"]
    S3 --> S4["Stage 4: Recipe Importer & Custom Builder"]
    S4 --> S5["Stage 5: Field Testing & Store Release"]

    style S0 fill:#22c55e,stroke:#15803d,color:#ffffff
    style S1 fill:#22c55e,stroke:#15803d,color:#ffffff
    style S2 fill:#3b82f6,stroke:#1d4ed8,color:#ffffff
    style S3 fill:#64748b,stroke:#334155,color:#ffffff
    style S4 fill:#64748b,stroke:#334155,color:#ffffff
    style S5 fill:#64748b,stroke:#334155,color:#ffffff
```

---

### 🟢 Stage 0: Research, Specification & Interaction Design `[COMPLETED]`
*Focus: Problem space validation, cognitive load modeling, and complete HCI design specification.*

- [x] **Problem Space Definition:** Analyzed kitchen friction points (wet/floury hands, dirty screens, lost context, missed timers, conversion friction).
- [x] **HCI Theory Foundations:** Applied Fitts' Law (large interactive targets `>= 48dp`), Hick-Hyman Law (single-step focus), Nielsen's heuristics, and multimodal redundancy.
- [x] **Comprehensive PRD Creation:** Documented in [`CookWave_PRD_HCI.md`](./CookWave_PRD_HCI.md) with system flowcharts, state transitions, and error-recovery trees.
- [x] **Repository Documentation:** Published project mission and quick-reference guides in [`README.md`](./README.md).

---

### 🟢 Stage 1: Core Multimodal Engine, Prototype & Codebase Stabilization `[COMPLETED - CURRENT]`
*Focus: End-to-end React Native frontend architecture, services, custom hooks, testing harness, and code quality cleanup.*

- [x] **Project Foundation & Clean Config:**
  - Expo SDK 58 configuration with React Native 0.88 and strict TypeScript (`@/*` -> `./src/*`).
  - Dark, high-contrast visual tokens ([`src/constants/colors.ts`](./src/constants/colors.ts)) satisfying WCAG 2.1 AA from 4–6 feet away.
  - Distance-scaled typography scales for mobile and kitchen tablet viewing ([`src/constants/typography.ts`](./src/constants/typography.ts)).
- [x] **Multimodal Services Layer:**
  - [`voiceParser.ts`](./src/services/voiceParser.ts): Rule-based intent parser (`NEXT_STEP`, `PREV_STEP`, `REPEAT_STEP`, `GO_TO_STEP`, `START_TIMER`, `PAUSE_TIMER`, `DISMISS_TIMER`, `CONVERT_UNITS`, `HELP`, `UNDO`) with `"Did you mean?"` fallback suggestions and safe fraction parsing.
  - [`timerService.ts`](./src/services/timerService.ts): Concurrent named kitchen timer manager supporting up to 4 simultaneous timers with pause, resume, expiration events, and `dismissCompletedTimer()`.
  - [`unitConverter.ts`](./src/services/unitConverter.ts): Real-time culinary unit converter with mass/volume formulas, input validation, and density mappings.
  - [`feedbackEngine.ts`](./src/services/feedbackEngine.ts): Unified Triple Confirmation Loop (visual state, audio chimes + `expo-speech` TTS, and `expo-haptics`).
  - [`storageService.ts`](./src/services/storageService.ts): Offline-first AsyncStorage client cache for Guest Mode preferences, favorites, and resume sessions.
- [x] **Custom Hooks & Navigation:**
  - [`useCookWaveTimers.ts`](./src/hooks/useCookWaveTimers.ts), [`useVoiceRecognition.ts`](./src/hooks/useVoiceRecognition.ts), [`useGestureTracking.ts`](./src/hooks/useGestureTracking.ts), [`usePreferences.ts`](./src/hooks/usePreferences.ts), and [`NavigationController.tsx`](./src/navigation/NavigationController.tsx).
- [x] **Kitchen-Ready UI Components (12 Components):**
  - `ActiveStepCard`, `ListeningBar`, `TimerBar`, `TimerModal`, `ConversionModal`, `GestureIndicator`, `DidYouMeanModal`, `VoiceCommandHelpModal`, `HciTestingPanel`, `LargeButton`, `RecipeListCard`, and `SettingsView`.
- [x] **Codebase Stabilization & Cleanups (2026-11-28):**
  - Replaced invalid HTML `<span>` tag in `LargeButton.tsx` with native `<View>` for full iOS/Android compatibility.
  - Stabilized `useVoiceRecognition` and `useGestureTracking` callback refs and unmount cleanup to prevent re-initialization and timer leaks.
  - Fixed palm-hold gesture handler in `App.tsx` / `timerService.ts` so holding an open palm dismisses expired alerts first and pauses running timers rather than deleting them.
  - Standardized modal close buttons (`48x48`) and `TimerBar` / step-dot `hitSlop` targets to satisfy `>= 48dp` ergonomics (FR-38).
  - Removed unused imports, dead placeholder screens, and added concise JSDoc/inline comments across all TypeScript source files.

---

### 🔵 Stage 2: Node.js + Supabase Backend & Native Kitchen Sensors `[NEXT PHASE PLAN]`
*Focus: Standing up the React Native + Node.js + Supabase full-stack architecture and replacing simulation-only sensors with native device pipelines.*

#### 2A. Supabase Database, Auth & Row-Level Security
- [ ] **PostgreSQL Schema Design & Migrations:**
  - `recipes` (`id`, `title`, `category`, `summary`, `prep_time_minutes`, `cook_time_minutes`, `servings`, `difficulty`, `tags`, `is_curated`, `created_at`).
  - `recipe_ingredients` (`id`, `recipe_id`, `name`, `amount`, `unit`, `notes`, `sort_order`).
  - `recipe_steps` (`id`, `recipe_id`, `step_number`, `instruction`, `highlighted_ingredients`, `timer_label`, `timer_duration_seconds`, `warning_note`).
  - `user_preferences` (`user_id`, `measurement_system`, `high_contrast_mode`, `audio_chimes_enabled`, `speech_readout_enabled`, `speech_rate`, `haptics_enabled`, `gesture_control_enabled`, `auto_read_step_on_change`, `keep_screen_awake`, `updated_at`).
  - `user_favorites` (`user_id`, `recipe_id`, `created_at`) & `cooking_sessions` (`user_id`, `recipe_id`, `step_number`, `updated_at`).
- [ ] **Supabase Auth & RLS Policies:**
  - Public read access for curated seed recipes; authenticated read/write scoped via `auth.uid() = user_id` for preferences, favorites, and resume sessions.
  - Preserve **Guest Mode** (`AsyncStorage` local-first) so users can cook immediately without signing up (FR-29), with optional account sync (FR-30).

#### 2B. Node.js + Express Backend Service (`backend/`)
- [ ] **Service Scaffolding:** Initialize `backend/` (Node.js + Express + TypeScript + `@supabase/supabase-js`) with `.env.example`, structured error handling, CORS, and request validation.
- [ ] **Core REST Endpoints:**
  - `GET /api/health` — liveness and Supabase connectivity check.
  - `GET /api/recipes` & `GET /api/recipes/:id` — paginated/filterable catalog fetch backed by Supabase.
  - `GET /api/densities` — culinary density lookup feed synced with mobile offline fallback.
  - `POST /api/sync/preferences` & `POST /api/sync/session` — authenticated sync endpoints validating payloads before persisting to Supabase.
- [ ] **Client Integration in Mobile App:**
  - Add typed API/Supabase adapter in `src/services/` so `storageService.ts` writes locally first (`AsyncStorage`) and syncs asynchronously with the Node.js/Supabase backend when signed in and online.

#### 2C. Native Kitchen Sensors & Device Integrations
- [ ] **Screen Wake Lock (FR-39):** Integrate `expo-keep-awake` while `COOKING` mode is active and `preferences.keepScreenAwake` is enabled.
- [ ] **Native Speech-to-Text Pipeline (FR-5, NFR-1):** Wire `@react-native-voice/voice` (or Expo native speech module) into `useVoiceRecognition.ts` for iOS/Android continuous listening with noise-tolerant fallback.
- [ ] **On-Device Air Gesture Vision Spike (FR-10, FR-11, NFR-7):** Prototype front-camera hand swipe and 1-second palm-hold detection via `react-native-vision-camera` + MediaPipe Hands frame processor (keeping `HciTestingPanel` available for simulator/HCI testing).
- [ ] **Native Acoustic Earcons:** Add bundled `.wav`/`.mp3` chime assets via `expo-av` / `expo-audio` so chimes work on iOS and Android as well as web.

---

### ⚪ Stage 3: Ambient UI & Tablet / Smart Display Adaptations `[PLANNED]`
*Focus: Large-screen ergonomics and kitchen environment optimization.*

- [ ] **Dedicated Tablet Split-View Layout:** Dual-pane layout on tablets (`>= 768px`): left pane for recipe overview, ingredients, and active timers; right pane for magnified active step execution.
- [ ] **Audio Ducking System:** Temporarily duck background music/podcasts when CookWave speaks or triggers a timer alarm.
- [ ] **Hands-Free Recipe Selection:** Voice navigation through the recipe catalog before entering cooking mode.

---

### ⚪ Stage 4: Recipe Importer & Custom Recipe Builder `[PLANNED]`
*Focus: Personalization, URL importing, and cross-device cooking.*

- [ ] **Node.js Web Recipe Importer (`POST /api/recipes/import`):** Parse recipe URLs (Schema.org / JSON-LD) on the Node.js server into structured CookWave steps, ingredients, and timer prompts stored in Supabase.
- [ ] **Custom Recipe Builder:** Create and edit personal recipes synced to Supabase Storage + PostgreSQL.
- [ ] **Cross-Device Session Sync:** Start a recipe on smartphone and resume seamlessly on a counter tablet via Supabase Realtime.

---

### ⚪ Stage 5: Usability Testing, HCI Benchmarking & Store Launch `[PLANNED]`
*Focus: Empirical evaluation and production delivery.*

- [ ] **Empirical HCI Usability Study:** Measure Task Completion Time (TCT), Error Recovery Rate (ERR), and System Usability Scale (SUS >= 75) with participants cooking real meals with messy hands.
- [ ] **Automated Test Suite & CI:** Add Jest unit tests for `voiceParser.ts`, `unitConverter.ts`, and `timerService.ts` plus GitHub Actions CI for `typecheck` and tests.
- [ ] **Store Packaging:** Build Android APK/AAB and iOS IPA bundles via EAS Build along with store metadata and privacy policies.

---

## 🛠️ Verification & Quality Assurance Checklist

| Check | Tool / Target | Status | Notes |
|---|---|---|---|
| TypeScript Compilation | `tsc --noEmit` | ✅ PASS | Zero diagnostics across all files |
| Path Alias Resolution | `@/*` -> `./src/*` | ✅ PASS | Verified in `tsconfig.json` |
| React Native Compatibility | Native primitives check | ✅ PASS | Replaced web `<span>` in `LargeButton.tsx` with `<View>` |
| Component Accessibility | WCAG 2.1 AA / FR-38 | ✅ PASS | Modal buttons `>= 48dp`; compact bar controls use `hitSlop` |
| Triple Feedback Engine | Visual + Audio + Haptic | ✅ PASS | Integrated into all dispatch actions |
| State & Hook Stability | React Hooks + AsyncStorage | ✅ PASS | Stable callback refs, unmount cleanup, palm-hold pause/dismiss fix |

---

## 📝 Changelog & Development Record

### [2026-11-28] - Codebase Cleanup, Inline Comments & Stage 2 Backend Plan
- **Fixed:** Replaced web-only `<span>` element in `src/components/LargeButton.tsx` with React Native `<View>` so native iOS/Android builds do not crash.
- **Fixed:** Prevented `SpeechRecognition` re-initialization on every render in `src/hooks/useVoiceRecognition.ts` using callback refs, and added unmount cleanup for timers/intervals in `src/hooks/useGestureTracking.ts`.
- **Fixed:** Added `dismissCompletedTimer()` in `src/services/timerService.ts` and updated `onPalmHold` in `App.tsx` so holding an open palm dismisses expired alerts first and pauses active timers instead of deleting them.
- **Fixed:** Added division-by-zero and `>= 1` step bounds checks in `src/services/voiceParser.ts` and positive-finite amount validation in `src/services/unitConverter.ts`.
- **Improved:** Standardized modal close buttons to `48x48dp`, added `hitSlop` on compact `TimerBar` and step-dot controls, removed unused imports and unreachable screen placeholders, and added simple JSDoc/inline comments across all source files.
- **Planned:** Locked in the React Native + Node.js + Supabase architecture and detailed the Stage 2 schema, Express API endpoints, offline-first sync strategy, and native sensor roadmap.

### [2026-11-01] - Architecture Scaffolding & Initial System Delivery
- **Fixed:** Resolved `Invalid value for '--ignoreDeprecations'` error in `tsconfig.json` by deprecating `baseUrl` and migrating path aliases to modern relative paths (`@/*` -> `./src/*`).
- **Added:** Comprehensive core component suite (12 components including `ActiveStepCard`, `ListeningBar`, `TimerBar`, `TimerModal`, `ConversionModal`, `HciTestingPanel`).
- **Added:** Multimodal services for triple feedback, multi-timer management, voice command parsing with fuzzy error recovery, and culinary unit conversion.
- **Added:** Complete interactive sample recipes with timing triggers and ingredient lists.
- **Created:** `status.md` living status and development roadmap tracker.
