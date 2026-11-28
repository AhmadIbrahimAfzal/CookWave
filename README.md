# 🍳 CookWave: Hands-Free Recipe Assistant

[![Course](https://img.shields.io/badge/Course-CS--3014%20Applied%20HCI-orange.svg)](https://github.com/AhmadIbrahimAfzal/CookWave)
[![Status](https://img.shields.io/badge/Status-Stage%201%20Prototype%20Complete-blue.svg)](https://github.com/AhmadIbrahimAfzal/CookWave)
[![Platform](https://img.shields.io/badge/Platform-React%20Native%20%7C%20Expo%20%7C%20iOS%20%26%20Android-green.svg)](https://github.com/AhmadIbrahimAfzal/CookWave)
[![Accessibility](https://img.shields.io/badge/Accessibility-WCAG%202.1%20AA-purple.svg)](https://github.com/AhmadIbrahimAfzal/CookWave)
[![License](https://img.shields.io/badge/License-MIT-lightgrey.svg)](LICENSE)

> **CookWave** is an interaction-focused mobile recipe assistant designed specifically for active, messy kitchen environments. By shifting primary interaction from fine touchscreen precision to **coarse multimodal inputs** (voice commands, contactless air gestures, and oversized touch targets), CookWave eliminates dirty screens, missed timers, and mid-recipe cooking interruptions.

---

## 📌 Executive Summary & Problem Space

Traditional cooking and recipe applications are optimized for desk or couch browsing. When brought to the kitchen counter, critical interaction breakdowns occur:
* 🖐️ **Wet, floury, and greasy hands** smudge screens and cause phantom mis-taps.
* 📍 **Lost context**: Users glance away to cook and lose their current step in cluttered recipe text.
* ⏱️ **Missed timers**: Multitasking cooks juggle several pans and forget or delay setting timers.
* ⚖️ **Friction in conversions**: Converting grams to cups or ounces requires exiting the app or touching dirty devices.

**CookWave's Solution:** A multi-modal interface prioritizing low-effort, hands-free interaction backed by a **triple-feedback confirmation loop** (Visual, Audio, Haptic) and robust error-recovery mechanisms.

---

## 📐 Multimodal Interaction Architecture

CookWave implements multimodal redundancy: every core action can be achieved via Voice, Air Gesture, or Coarse Touch.

```mermaid
graph TD
    A[Kitchen Context / User Intent] --> B{Input Modality}
    B -->|Voice Command| C[Speech Recognition Engine]
    B -->|Air Gesture| D[MediaPipe Hand Vision]
    B -->|Coarse Touch| E[Large Touch Target >= 48dp]
    
    C -->|Parsed Intent| F[Central Action Dispatcher]
    C -->|Uncertain / High Noise| G[Error Recovery: 'Did You Mean?' Dialog]
    G -->|User Touch or Voice Retry| F
    
    D -->|Swipe / Palm Hold| F
    D -->|Out of Detection Zone| H[Safe Neutral: Ignored]
    
    E --> F
    
    F --> I[State Controller: Step / Timers / Conversions]
    I --> J[Triple Feedback Engine]
    J --> K[Visual: Step Card, High-Contrast UI]
    J --> L[Audio: Chime & TTS Readout]
    J --> M[Haptic: Distinct Vibration Patterns]
```

---

## ✨ Key Features

* 📖 **Single-Step Focus Cards**: One step per screen with high-contrast, large typography (≥24pt on mobile, ≥28pt on tablet) legible from 4–6 feet away.
* 🎙️ **Hands-Free Voice Navigation**: Read instructions aloud, navigate forward/backward, and control timers without lifting a finger.
* 🖐️ **Contactless Air Gestures**: Swipe through steps and hold an open palm for 1 second to pause or dismiss active timer alerts.
* ⏱️ **Concurrent Named Timers**: Run and track up to 4 simultaneous kitchen timers (e.g., *"Boil pasta"*, *"Bake crust"*) with audible, visual, and haptic notifications.
* 🔄 **Instant In-Place Conversions**: Convert metric and imperial units (with built-in density tables for flour, sugar, butter) seamlessly without leaving the current recipe step.
* 🛡️ **Defensive Error Recovery**: Noise-tolerant *"Did you mean...?"* fallbacks, generous gesture debouncing, and one-tap undo controls.
* ♿ **Universal Accessibility**: Meets WCAG 2.1 AA standards, supporting high-contrast themes, screen-readers, and guest-first offline mode.

---

## 🗣️ Voice & Gesture Quick Reference

| Action | Voice Command | Air Gesture | Touch Alternative |
|---|---|---|---|
| **Next Step** | *"Next step"* | Air Swipe Left → Right | Large Next Button (≥48dp) |
| **Previous Step** | *"Previous step"* / *"Go back"* | Air Swipe Right → Left | Previous Button |
| **Read Aloud** | *"Read step"* | — | Speaker Icon Button |
| **Start Timer** | *"Start timer [name], [duration]"* | — | Quick-timer button |
| **Stop / Dismiss Timer** | *"Dismiss timer [name]"* / *"Pause timer"* | Open Palm Hold (~1s) | Dismiss Button |
| **Check Time** | *"How much time is left?"* | — | Glance at top Timer Bar |
| **Unit Conversion** | *"Convert [amount] [unit] to [unit]"* | — | Conversion popup |
| **Help & Prompts** | *"Help"* / *"What can I say?"* | — | Help icon |

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Mobile Framework** | React Native `0.88` + Expo SDK `58` (TypeScript) | Cross-platform mobile client for iOS, Android, and tablets |
| **Backend & API** | Node.js + Express (TypeScript) | Recipe catalog API, Schema.org recipe importing, and sync orchestration *(Stage 2)* |
| **Database & Auth** | Supabase (PostgreSQL, Auth, Storage, RLS) | Cloud recipe storage, user accounts, and cross-device preference/session sync *(Stage 2)* |
| **Local Offline Cache** | `@react-native-async-storage/async-storage` | Guest-first offline persistence for preferences, favorites, and resume state |
| **Speech & Haptics** | `expo-speech`, `expo-haptics`, Web Speech / Native STT | Triple feedback loop, TTS readouts, and hands-free voice command parsing |
| **Gesture Tracking** | Wizard-of-Oz Harness *(Stage 1)* → MediaPipe / VisionCamera *(Stage 2)* | Contactless air swipes and 1-second open-palm holds via front camera |
| **UI Design System** | Custom High-Contrast Tokens (`>= 48dp` targets) | Minimalist, glanceable dark-mode UI designed for 4–6 ft kitchen distance |

---

## 📁 Repository Structure

```text
CookWave/
├── App.tsx                 # Root multimodal orchestrator & central voice/gesture dispatcher
├── index.ts                # Expo root component entry point
├── CookWave_PRD_HCI.md     # Comprehensive Product Requirements & HCI Interaction Document
├── status.md               # Living development status, QA checklist, and Stage 2+ roadmap
├── README.md               # Project documentation and developer reference
├── package.json            # React Native / Expo dependencies and scripts
├── tsconfig.json           # Strict TypeScript configuration with @/* path alias
├── src/
│   ├── components/         # Kitchen-ready UI cards, modals, bars, and HCI testing panel
│   ├── constants/          # High-contrast colors, typography, densities, voice commands
│   ├── data/               # Curated offline seed recipes
│   ├── hooks/              # Voice recognition, gesture tracking, timers, and preferences
│   ├── navigation/         # Shallow bottom bar / tablet rail navigation controller
│   ├── services/           # Voice parser, timer manager, unit converter, feedback, storage
│   └── types/              # Shared TypeScript interfaces for recipes, timers, voice, gestures
└── assets/                 # App icons and splash assets
```

---

## 📚 Project Documentation

For complete design rationale, persona definitions, use case specifications, and evaluation plans, consult the primary design document:
* 📄 [CookWave_PRD_HCI.md](file:///d:/Personal/Projects/CookWave/CookWave_PRD_HCI.md) — Product Requirements & Interaction Design Document (CS-3014 Applied HCI).

---

## 👥 Contributors & Authors

* **Raeyyan Habib** — [raeyyanhabib12@gmail.com](mailto:raeyyanhabib12@gmail.com)
* **Ahmad Ibrahim Afzal** — [GitHub Profile](https://github.com/AhmadIbrahimAfzal)

---

## 📄 License

This project is licensed under the MIT License. See the LICENSE file for details.
