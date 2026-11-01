# CookWave: Hands-Free Recipe Assistant

**Product Requirements and Interaction Design Document**
Course: CS-3014 Applied HCI
Version: 0.3 (Revised with HCI Architecture Diagrams, Cross-References & Proposed Solutions)
Status: Open questions in Section 17 reviewed with proposed design consensus.

Assumptions are marked **[Assumption]** throughout. Requirements are linked to the user needs and design rationale that justify them, so the reasoning can be defended in the final presentation.

---

## Table of Contents

- [1. Purpose](#1-purpose)
- [2. Problem Statement](#2-problem-statement)
- [3. Design Goals](#3-design-goals)
- [4. Users and Personas](#4-users-and-personas)
- [5. Context of Use](#5-context-of-use)
- [6. Scenarios](#6-scenarios)
- [7. Use Cases](#7-use-cases)
- [8. Interaction Design Principles](#8-interaction-design-principles)
- [9. Interaction Design & Architecture](#9-interaction-design)
- [10. Functional Requirements](#10-functional-requirements)
- [11. Non-Functional Requirements](#11-non-functional-requirements)
- [12. Evaluation Plan](#12-evaluation-plan)
- [13. Ethics and Data Practices](#13-ethics-and-data-practices)
- [14. Milestones](#14-milestones-draft)
- [15. Risks and Mitigations](#15-risks-and-mitigations)
- [16. Appendix A: Initial Voice Command Set](#16-appendix-a-initial-voice-command-set)
- [17. Open Questions & Recommended Directions](#17-open-questions)

---

## 1. Purpose

This document defines what CookWave must do, for whom, and how well. It is the reference for:

- Designing screens and interaction flows in Figma
- Planning the React Native and Node.js builds
- Writing the evaluation plan and testing with users

It follows the course lifecycle: Discover, Define, Develop, Deliver. Each section is tagged with the phase it mainly supports.

---

## 2. Problem Statement

People cooking with wet, greasy or floury hands cannot use a touchscreen without making the device dirty or triggering controls by accident. Recipe apps are designed for browsing at a desk, not for use mid-recipe at a counter.

The result is a set of breakdowns that happen repeatedly during cooking:

- The user loses their place in the recipe after looking away.
- The user leaves the stove or sink to touch the screen, which interrupts cooking.
- Timers are missed because they were set late or not set at all.
- Units are converted by guesswork, or the user stops to search for a conversion.

**Design opportunity:** Shift the primary interaction from fine touch to coarse, low-effort input (voice, air gesture, and large touch targets) while keeping every action possible through touch alone.

---

## 3. Design Goals

### 3.1 Usability Goals

| Goal | Measurable target | Source |
|---|---|---|
| Effectiveness | 90% of participants complete a three-step recipe with timers using only hands-free controls | Success metric |
| Efficiency | A timer can be started by voice in under 10 seconds in the first session | Success metric |
| Learnability | A first-time user can start a timer by voice without instruction after one guided demo | Test in Phase 5 |
| Error tolerance | 90% of recognition failures are resolved within two attempts using the offered fallback | Success metric |
| Safety | No timer expires silently; no ingredient conversion is shown without its unit | Requirement FR-18, FR-22 |

### 3.2 User Experience Goals

| Goal | Description |
|---|---|
| Calm and confident | The user always knows what the app heard and what it did |
| Unobtrusive | The app supports cooking and does not demand attention beyond what the step requires |
| Trustworthy | Timers and conversions are reliable enough that the user does not double-check them |
| Respectful of the kitchen | The app does not assume quiet, clean hands, or good lighting |

### 3.3 Accessibility Goal

The app must be usable by people with limited dexterity, low vision, or hearing difficulty. Every function must be reachable by at least two input methods (Section 9.4).

---

## 4. Users and Personas

Personas are built from the Phase 2 research and must be checked against interview data. They are typical users, not idealised ones. Where a persona is marked **[Assumption]**, the team must validate it in Phase 2 interviews.

### 4.1 Primary Persona: Amara, Novice Home Cook

- **Age and life:** 24, renting a flat, cooks three to four times a week, mostly from recipes on her phone.
- **Goals:** Follow recipes correctly, build confidence, avoid mistakes like over-baking.
- **Pain points:** Forgets which step she is on after checking the screen. Loses confidence when a recipe uses unfamiliar units. Gets flour on the phone and stops using it.
- **Context:** Cooks alone at a small counter, phone propped against the backsplash, hands often in dough.
- **Design implications:** Step-by-step cards with progress visible at all times (FR-1, FR-3). Plain-language guidance. Easy voice commands for "next" and "read step." Large controls that tolerate messy hands.

### 4.2 Primary Persona: Hamza, Busy Parent

- **Age and life:** 38, two children, works from home part-time, cooks dinner while helping with homework.
- **Goals:** Get dinner on the table with several things cooking at once, without burning anything.
- **Pain points:** Runs three timers at once and cannot keep track. Walks away from the stove and forgets the time. Child interruptions break his concentration.
- **Context:** Kitchen with extractor fan running, children nearby, two pans on the stove, phone on a shelf 4 to 5 feet away.
- **Design implications:** Multiple named timers, each clearly identified (FR-15 to FR-17). Quick voice commands that work in noise. Alerts that are impossible to miss, including vibration when the phone is in a pocket.

### 4.3 Primary Persona: Sana, Experienced Hobbyist

- **Age and life:** 52, cooks often and experiments with recipes from different countries.
- **Goals:** Scale recipes, convert between metric and imperial, keep her workflow moving.
- **Pain points:** Converting 200 grams of flour to cups means leaving the recipe to search. Her current app's menus are deep and slow to navigate.
- **Context:** Experienced, comfortable with technology, but often has her hands full.
- **Design implications:** Fast in-place conversion by voice or touch (FR-21, FR-22). Shallow navigation with no more than two levels to reach any function (Section 9.1).

### 4.4 Secondary Persona: Bilal, Limited Dexterity

- **Age and life:** 61, has reduced fine motor control in his right hand after an injury, cooks for family meals.
- **Goals:** Cook independently without relying on others to operate the phone.
- **Pain points:** Small touch targets cause repeated mis-taps. Gesture-only designs may not suit his range of movement.
- **Design implications:** Touch targets of at least 48 by 48 dp (FR-38). Voice and gesture alternatives for every function (NFR-15). Settings to adjust gesture sensitivity **[Assumption: this setting is added in Phase 4 if the usability tests show a need]**.

### 4.5 Persona Scope

Other people in the kitchen are not users of the app. **[Assumption]** The primary user is the person doing the cooking.

---

## 5. Context of Use

Context is the most important input to the design. Each dimension below gives a design constraint.

**Physical environment.** The phone or tablet sits on a counter or in a stand, typically 3 to 6 feet from the user at the stove or sink. Hands may be wet, oily or floury. Lighting ranges from bright daylight to dim evening kitchens. Heat and steam affect the device.

**Social environment.** Family members may be present and talking. Children may interrupt. The user may be in conversation while cooking. Voice commands must work in a noisy, social setting, and the app must not use sound that competes with a child's voice unnecessarily.

**Noise.** Extractor fans, sizzling, running water and radio. Voice recognition accuracy drops in these conditions. This is the main reason for the fallback design in Section 9.5.

**Organisational and task context.** Cooking is interrupted frequently. Users switch between tasks and return to the app. The app must support resumption, so users return to the same step.

**Technical environment.** Users' own phones and tablets, no extra hardware (Section 3 Usability & Accessibility Goals). Mixed device quality. Camera and microphone must be requested with a clear reason.

---

## 6. Scenarios

Scenarios show how the product fits into real use. Each scenario is a story, not a specification. They are used to communicate with the team and to play through design options before committing to them.

### 6.1 Scenario: Amara makes a sponge cake

Amara is halfway through a sponge cake. Her hands are covered in batter. She says "Next step," and the card advances. The screen shows "Step 4 of 9" with a progress bar. A short tone and a vibration confirm the command. She says "Read step," and the instructions are read aloud while she mixes.

She then says "Start timer bake, 25 minutes." A chime and a visible confirmation show the timer is running. The timer shows "Bake: 24:59" in large type. She glances at it from across the room.

### 6.2 Scenario: Hamza, pasta and sauce at once (error path)

Hamza says "Start timer pasta, 10 minutes." The extractor fan is loud, and the app does not recognise the command. The screen shows: "I didn't catch that. Did you mean: *start timer pasta, 10 minutes*, *start timer pasta, 1 minute*?" along with a large retry button. He taps the correct match. The timer starts, and the confirmation is shown on screen and read aloud.

Two minutes later, the sauce timer goes off. An alert sounds, the phone vibrates in his pocket, and the screen shows "Sauce timer: done." He raises his palm for a second, and the alert is dismissed. The design goal is that he never has to find the phone to deal with it.

### 6.3 Scenario: Sana converts a measurement

Sana is reading a recipe that asks for 200 grams of flour, and she wants cups. She says "Convert 200 grams of flour to cups." The result appears as "200 g flour ≈ 1.6 cups (approx.)," and it is read aloud. She continues without leaving the recipe.

### 6.4 Scenario: Bilal and the fallback

Bilal tries a left-to-right swipe to move to the next step, but his hand does not reach the detection zone. The app does not react, which is the intended behaviour (FR-12). He taps the large "Next" button on screen, and it works. He can then continue with touch, or try voice, without losing his place.

---

## 7. Use Cases

Use cases describe the interaction step by step. Essential use cases describe intentions and system responsibilities without interface detail. Full use cases add the normal and alternative courses that the developers and testers need.

### 7.1 Essential Use Case: Start a Timer

| User intention | System responsibility |
|---|---|
| Request a timer with a name and duration | Accept the request by voice or touch |
| Confirm the timer is running | Show the timer and confirm the action |
| Monitor the timer | Show remaining time |
| Respond when the timer ends | Alert the user and allow dismissal |

### 7.2 Full Use Case: Convert Units by Voice

**Actor:** Cook
**Precondition:** A recipe is open or the conversion screen is available.
**Trigger:** The user says "Convert [amount] [unit] to [unit]."

**Normal course:**
1. The system listens and shows the listening indicator.
2. The user speaks the conversion request.
3. The system recognises the amount, source unit and target unit.
4. If an ingredient is named, the system applies the density table for that ingredient.
5. The system displays the result, marked "approx." when an ingredient density is used.
6. The system reads the result aloud.
7. The system returns to the previous screen.

**Alternative course A (not recognised):** At step 3, if the command cannot be parsed, the system shows "Did you mean…?" with up to three matches and a retry button. Return to step 2.

**Alternative course B (unknown ingredient):** At step 4, if the ingredient is not in the table, the system converts by volume or weight only, and shows: "Ingredient density not known. Showing generic conversion." Continue to step 5.

**Alternative course C (speech engine unavailable):** At step 1, if voice input fails, the system shows a unit converter with on-screen input. Continue to step 5 with touch.

**Postcondition:** The result is visible, and the user's place in the recipe is unchanged.

---

## 8. Interaction Design Principles

These principles apply to every screen and interaction. Each one links to the reasoning in the course material.

**Multiple modalities, one outcome.** Every function is available through touch, voice and gesture (NFR-15). The user chooses the method that suits the moment. The outcome must be the same whichever method is used.

**Visibility of system status.** The user must always know what the system is doing: whether it is listening, whether it heard the command, and whether the timer is running. This is covered by the listening indicator (FR-6), confirmations (FR-32) and the gesture tracking indicator (FR-14).

**Match between the system and the real world.** Use cooking language: "Next step," "Bake," "Sauce." Avoid technical terms.

**User control and freedom.** Every action can be undone or cancelled (FR-35). The user is never stuck in a mode.

**Error prevention and recovery.** Designing for error is the central principle here: human error is predictable, so the interface should prevent, detect and recover from it, rather than rely on the user to avoid it (see Section 9.5).

**Recognition over recall.** Show available commands and timer names on screen. The user should not have to remember a command list. A "Help" command shows the current options.

**Consistency.** The same gesture always means the same thing. "Next step" by voice, touch and swipe all move forward one step.

**Aesthetic and minimalist design.** Show only what the current step needs. Use large type, high contrast and generous white space.

---

## 9. Interaction Design

### 9.1 Navigation

The app uses a shallow structure. The primary screen is the recipe card, and every other function is no more than two taps or one voice command away.

**Global navigation:** Library, Active Timers, Conversion, Settings. Visible in a bottom bar on phones and a side rail on tablets.

**Local navigation:** Within a recipe, the user moves between steps using progress and the step counter. The progress bar is also a control, so the user can tap a step to jump to it.

**Golden rules applied:**
- *Know where you are:* the step counter ("Step 4 of 9") and recipe title are always visible.
- *Know what you can do:* active controls use a consistent style. Non-interactive text does not look like a button.
- *Know where you are going:* button labels describe the outcome ("Next step," not "Continue").
- *Know where you have been:* every action produces a confirmation (FR-32), and the back command returns to the previous step (FR-35).

### 9.2 Screen Layout

**Recipe card:** Step number at the top, large instruction text in the centre, timer prompts inline with the step, and controls at the bottom within thumb reach. Text is grouped by meaning, so ingredients and actions are visually separate.

**Timers panel:** Each timer is a card with its name first, then the remaining time in large numerals, then the pause and dismiss controls. Numbers are right-aligned so they are easy to compare.

**Listening state:** A clear, persistent indicator (for example, a coloured bar at the top of the screen plus a microphone icon) appears while listening and disappears when it stops.

### 9.3 Interaction Types

Following the course's interaction types:

- **Instructing:** voice commands ("Start timer…"), used when the user knows exactly what to do.
- **Manipulating:** touch controls on cards, timers and sliders.
- **Responding:** timer alerts and step reminders, where the system takes the initiative.
- **Exploring:** the recipe library, where users browse by category.
- **Conversing:** not used in version 1. Conversational dialogue is out of scope because it adds complexity without a clear benefit for short commands.

### 9.4 Input Method Mapping

Every function has a primary and an alternative input, so no single method is required.

| Function | Touch | Voice | Gesture |
|---|---|---|---|
| Next or previous step | Button | "Next step" / "Previous step" | Left or right swipe |
| Read step aloud | Button | "Read step" | None |
| Start timer | Button and form | "Start timer…" | None |
| Pause or dismiss timer | Button | "Pause timer…" / "Dismiss timer…" | Open palm (about 1 second) |
| Convert units | Input field | "Convert…" | None |
| Stop listening | Button | "Stop listening" | None |

Gesture is not used for text entry or conversions, because those tasks are poorly suited to air gesture.

#### 9.4.1 Multimodal Interaction Architecture

```mermaid
graph TD
    A[Kitchen Context / User Intent] --> B{Input Modality}
    B -->|Voice Command| C[Speech Recognition Engine]
    B -->|Air Gesture| D[MediaPipe Hand Tracking]
    B -->|Coarse Touch| E[Large Touch Target >= 48dp]
    
    C -->|Parsed Intent| F[Central Action Dispatcher]
    C -->|Uncertain / High Noise| G[Fallback: Did You Mean? Dialog]
    G -->|User Touch / Voice Retry| F
    
    D -->|Swipe / Palm Hold| F
    D -->|Out of Zone / False Positive| H[Ignore / Safe Neutral State]
    
    E --> F
    
    F --> I[State Controller: Recipe / Timers / Conversions]
    I --> J[Triple Feedback Engine]
    J --> K[Visual: Card State, High-Contrast UI]
    J --> L[Audio: Confirmation Chime & TTS Readout]
    J --> M[Haptic: Distinct Vibration Patterns]
```

### 9.5 Feedback and Error Recovery

**Feedback** follows the rule that every successful command produces three signals: visual (on-screen change), audio (tone or spoken confirmation) and haptic (vibration). The user can turn audio and haptic off individually (FR-32), but never visual.

**Error recovery** is designed around the three most likely failures:

1. **Voice not recognised:** Show "Did you mean…?" with up to three matches and a retry button (FR-7). Do not say "error" or show technical codes (FR-34).
2. **Gesture not recognised or detected falsely:** Gestures require a deliberate hold for palm actions and a short cooldown between swipes, so normal cooking movements do not trigger them. An on-screen button performs the same action (FR-33).
3. **Permission or device failure:** The app remains fully usable through touch. It explains in plain language what the missing permission enables.

**Undo:** The last navigation step or timer change can be undone (FR-35), because users make mistakes in a hurry.

### 9.6 Display and Readability

Readability at 4 to 6 feet is a core requirement, not a styling choice. Body text is at least 24 pt on phones and 28 pt on tablets (FR-36). Timer digits are larger still. Contrast meets WCAG 2.1 AA in light and dark modes (FR-37). Colour is never the only signal: a timer that has ended shows a shape and text as well as colour.

**[Assumption]** These values are starting points. The Phase 5 kitchen test measures whether they are readable at the distances in Section 5.

---

## 10. Functional Requirements

Each requirement has a priority: **P0** is must-have for launch, **P1** is important but can slip, **P2** is nice to have. The rationale column links each requirement to the user need that justifies it.

### 10.1 Recipe Navigation

| ID | Priority | Requirement | Rationale |
|---|---|---|---|
| FR-1 | P0 | One recipe step per screen as a card, with a progress bar and step count | Amara loses her place without visible progress |
| FR-2 | P0 | Move between steps by touch, voice or gesture | Hands are often occupied; each method covers a different situation |
| FR-3 | P0 | Current step and total steps are always visible | Supports visibility of system status |
| FR-4 | P1 | Jump to a specific step by voice ("Go to step 4") | Hamza may need to revisit an earlier step |

### 10.2 Voice Control

| ID | Priority | Requirement | Rationale |
|---|---|---|---|
| FR-5 | P0 | Accept the defined command set (Appendix A) using the device's native speech recognition | Reduces development risk and uses familiar platform behaviour |
| FR-6 | P0 | Show a visible listening indicator; stop listening after a set period of silence | Users must know when the app is listening, to avoid speaking into silence or sending unintended commands |
| FR-7 | P0 | Unrecognised commands show "Did you mean…?" with up to three matches and a retry button | Recovers from noise without making the user start over |
| FR-8 | P0 | Read the current step aloud on request, with an optional automatic read on step change | Amara cannot read the screen while mixing |
| FR-9 | P1 | Adjust text-to-speech speed; turn spoken confirmations on or off | Individual preference; reduces repetition for experienced users |

### 10.3 Gesture Control

| ID | Priority | Requirement | Rationale |
|---|---|---|---|
| FR-10 | P0 | Detect a left or right swipe in the air to move between steps | Alternative to voice for quiet kitchens |
| FR-11 | P0 | Detect an open palm held for about one second to pause or dismiss a timer | A deliberate hold avoids accidental triggers |
| FR-12 | P0 | Ignore gestures when no hand is visible or the hand is outside the detection zone | Prevents unintended actions, as in Bilal's scenario |
| FR-13 | P0 | Gesture control can be turned off in settings | Users with reduced movement, or in busy kitchens, need to disable it |
| FR-14 | P1 | Show an on-screen indicator when a hand is detected | Makes the tracking state visible, so the user knows why it did or did not respond |

### 10.4 Timers

| ID | Priority | Requirement | Rationale |
|---|---|---|---|
| FR-15 | P0 | Start a named timer by voice ("Boil pasta, 10 minutes") or touch | Hamza runs several timers, so names matter |
| FR-16 | P0 | Support at least four timers running at the same time | Reflects Hamza's real cooking load |
| FR-17 | P0 | Each timer shows its name, remaining time and pause or dismiss controls | Recognition over recall: the user can see what each timer is for |
| FR-18 | P0 | Alert with sound, vibration and a visual alert when a timer ends, even when the screen is not in focus | No silent expiry; the user may be in another room |
| FR-19 | P1 | Ask "How much time is left?" and hear the remaining time for each timer | Supports checking without looking at the screen |
| FR-20 | P1 | Repeat all timers by voice ("Repeat timers") | Recovers from missed information |

### 10.5 Unit Conversion

| ID | Priority | Requirement | Rationale |
|---|---|---|---|
| FR-21 | P0 | Convert between grams, kilograms, cups, tablespoons, teaspoons, millilitres and ounces by voice or touch | Sana's workflow; no need to leave the recipe |
| FR-22 | P0 | Show and read aloud the conversion result, including the unit | Prevents unit confusion, a safety issue in baking |
| FR-23 | P1 | Ingredient-specific conversions for common items (flour, sugar, butter) | Volume-to-weight conversion depends on density **[Assumption: a small built-in table covers common ingredients]** |

### 10.6 Recipe Library

| ID | Priority | Requirement | Rationale |
|---|---|---|---|
| FR-24 | P0 | Curated library, browsable by category and searchable by name | Matches the non-goal of user-created content in version 1 |
| FR-25 | P0 | Each recipe shows ingredients, quantities, servings and steps | Core content |
| FR-26 | P1 | Scale ingredient quantities by number of servings | Sana and Hamza adapt recipes to different group sizes |
| FR-27 | P1 | Save recipes to favourites | Supports returning users |
| FR-28 | P1 | Remember the last recipe and step, to resume after closing the app | Supports the interruption-heavy context in Section 5 |

### 10.7 Accounts and Preferences

| ID | Priority | Requirement | Rationale |
|---|---|---|---|
| FR-29 | P0 | Use the app as a guest, with preferences stored on the device | Lowers the barrier to first use |
| FR-30 | P1 | Create an account with email and password to sync favourites and preferences | Useful across devices; can be deferred (Question 8) |
| FR-31 | P1 | Preferences for units (metric or imperial), text size, contrast and gesture control | Accommodates Bilal and users in different countries |

### 10.8 Feedback and Error Recovery

| ID | Priority | Requirement | Rationale |
|---|---|---|---|
| FR-32 | P0 | Every successful command gives visual, audio and haptic confirmation; audio and haptic can be turned off individually | Visibility of system status; supports users in noisy or quiet settings |
| FR-33 | P0 | If speech or gesture fails, large on-screen buttons perform the same action | Ensures no user is stuck |
| FR-34 | P0 | Error messages are plain language, with a clear next step | Avoids technical jargon |
| FR-35 | P1 | Undo the last navigation or timer change | Users make mistakes in a hurry |

### 10.9 Display and Accessibility

| ID | Priority | Requirement | Rationale |
|---|---|---|---|
| FR-36 | P0 | Large type readable at 4 to 6 feet: at least 24 pt on phones, 28 pt on tablets | Context of use, Section 5 |
| FR-37 | P0 | WCAG 2.1 AA contrast in light and dark modes | Lighting varies from daylight to dim kitchens |
| FR-38 | P0 | Touch targets at least 48 by 48 dp, spaced to avoid accidental taps | Wet and floury hands; limited dexterity |
| FR-39 | P0 | Screen stays awake while cooking mode is active | Prevents losing the recipe mid-step |
| FR-40 | P1 | Support system-level text scaling | Accessibility for low vision |

---

## 11. Non-Functional Requirements

### 11.1 Performance

- **NFR-1:** Voice command response (end of speech to visible confirmation) under 1.5 seconds on a mid-range device in normal conditions.
- **NFR-2:** Gesture recognition latency under 300 milliseconds from gesture completion to action.
- **NFR-3:** Recipe screens load in under 2 seconds on a standard 4G connection.
- **NFR-4:** Timers accurate to within one second over one hour, including in the background.

### 11.2 Reliability

- **NFR-5:** Active timers keep running when the phone locks or the app is in the background, and alert the user on expiry.
- **NFR-6:** Recipe progress is recovered after a crash or forced close.

### 11.3 Privacy and Security

- **NFR-7:** Camera frames used for gesture detection are processed on the device and are not stored or uploaded.
- **NFR-8:** Voice audio is processed through the device's native speech service. The app does not record or store audio. **[Assumption]** This must be confirmed against platform privacy terms during design.
- **NFR-9:** Camera and microphone permissions are requested only when the feature is first used, with a plain-language explanation of why.
- **NFR-10:** Account data (email, password hash, favourites) is encrypted in transit (TLS) and stored securely.

### 11.4 Compatibility

- **NFR-11:** Android 10 and later, iOS 15 and later. **[Assumption]** Confirm against the team's test devices.
- **NFR-12:** Phones (5 to 7 inches) and tablets (8 to 13 inches), in portrait and landscape.

### 11.5 Battery and Device Load

- **NFR-13:** Continuous gesture detection should use no more than about 10% battery per hour of active cooking on a mid-range device. **[Assumption]** Measure in testing.
- **NFR-14:** Camera processing pauses automatically when gesture control is off or the app is in the background.

### 11.6 Accessibility

- **NFR-15:** All functions are reachable by touch, voice and gesture, so no single input method is required.
- **NFR-16:** Screen reader labels for all controls.

---

## 12. Evaluation Plan

Evaluation runs across the course phases. Each method answers a specific question, and the results feed back into the design.

### 12.1 Phase 2: Requirements Data Gathering

**Methods:** Semi-structured interviews and contextual inquiry in a real or simulated kitchen with each user group.

**Questions answered:** How do people cook with their hands occupied? Which interruptions are most frequent? What workarounds do people already use?

**Points to observe:** Whether participants stop cooking to touch their phones, how they currently manage timers, and what they say about voice assistants in the kitchen.

### 12.2 Phase 3: Storyboards and Card Prototype

**Methods:** Storyboards for the three scenarios in Section 6. Card-based prototype for the timer and conversion use cases, tested by walking participants through the cards.

**Questions answered:** Does the sequence of steps make sense? Do participants understand what each command does? Where do they expect to be able to speak?

### 12.3 Phase 4: Low-Fidelity and High-Fidelity Prototypes

**Low-fidelity:** Paper sketches of the recipe card, timers panel and listening state, tested for layout and information grouping.

**Wizard-of-Oz testing:** For voice and gesture, a researcher operates the prototype behind the scenes while the participant believes it is automatic. This tests the interaction design before the speech and gesture features are built.

**Ethics note:** Wizard-of-Oz involves deception, so it is acceptable only if (a) harm is minimal, (b) no alternative method is available for this question, and (c) every participant is debriefed afterwards, explaining what was hidden and why. Participants may withdraw at any time, and their data may be deleted on request.

**High-fidelity:** Figma mockups covering the recipe card, timers, listening state, gesture indicator and error recovery screens. Tested for legibility at distance and touch-target size.

### 12.4 Phase 5: Working Prototype in the Kitchen

**Participants:** At least five per user group, recruited across the personas in Section 4.

**Methods:** Think-aloud during task performance. Task completion and time measures. System Usability Scale (SUS) at the end. Observation of environmental effects (noise, lighting, steam).

**Tasks:** Complete a three-step recipe with two timers using only hands-free controls. Convert a measurement by voice. Recover from a deliberately misrecognised command.

### 12.5 Phase 6: Heuristic Evaluation

Before the final test, evaluators check the interface against Nielsen-style heuristics and the principles in Section 8. This catches issues cheaply before users are involved. **[Assumption]** Team members act as evaluators; a second course group is used if available.

### 12.6 Success Metrics

| Measure | Target |
|---|---|
| Voice command recognised on first attempt (quiet setting) | At least 85% |
| Voice command recognised on first attempt (noisy kitchen simulation) | At least 70% |
| Gesture recognised as intended | At least 80% |
| Gesture false positive rate during normal cooking movements | Below 5% |
| Task completion, three-step recipe with timers, hands-free only | At least 90% |
| Time to start a timer by voice, first session | Under 10 seconds on average |
| SUS score in final evaluation | 75 or above |
| Recognition failures resolved within two attempts using fallback | At least 90% |

Results are reported against these targets. Where a target is missed, the report explains the likely cause and what the team would change.

---

## 13. Ethics and Data Practices

The course's ethics requirements apply to every test with real participants.

- **Informed consent** is obtained before every session, in plain language, covering what is recorded (video, audio, notes), how it is stored, and how long it is kept.
- **Participation is voluntary.** Students in this course may not be penalised for declining to take part, and the team must offer an alternative. Whoever runs the study must not be someone with power over the participant's grades.
- **Recordings** of participants' faces and kitchens are minimised. The team records only what the analysis needs, stores it securely, and deletes it after the course.
- **Children** are not recruited for usability testing. The app is not designed for children in this version.
- **Debriefing** follows any Wizard-of-Oz session.
- **Sensitive environments:** Participants may test in their own kitchens. Participants may decline to show their home, and the team does not photograph personal items.

---

## 14. Milestones (Draft)

These weeks are placeholders and must be aligned with the course's six-phase schedule and submission dates.

| Weeks | Activity | Course phase | Deliverable |
|---|---|---|---|
| 1 to 3 | Requirements, personas, scenarios, voice vocabulary | Discover and Define | Phase 1 proposal (complete), Phase 2 personas and scenarios |
| 4 to 6 | Storyboards, card prototype, low-fidelity sketches. Spike MediaPipe in React Native. | Develop | Phase 3 storyboards and sketches |
| 7 to 9 | High-fidelity Figma mockups. Wizard-of-Oz testing of voice and gesture. | Develop | Phase 4 prototypes and test findings |
| 10 to 12 | Build core navigation, voice commands, timers. Gesture prototype. | Develop | Working prototype |
| 13 to 14 | Integration, kitchen testing, fixes | Deliver | Phase 5 evaluation report |
| 15 | Final presentation and mockup review | Deliver | Final presentation |

---

## 15. Risks and Mitigations

| Risk | Impact on users | Mitigation | Related |
|---|---|---|---|
| Noisy kitchens reduce voice accuracy | Commands fail, user frustrated | Visible listening state, "Did you mean…?" prompts, large fallback buttons | FR-6, FR-7, FR-33 |
| False gesture triggers from normal cooking movement | Unintended step changes | Deliberate hold for palm gestures, cooldown between swipes, option to disable gestures | FR-11, FR-13 |
| Camera tracking drains battery | Phone dies mid-recipe | Pause processing when not needed; measure early | NFR-13, NFR-14 |
| Lighting affects hand detection | Gestures ignored | Test in dim and bright conditions; show tracking indicator | FR-14 |
| MediaPipe may need a native module in React Native | Gesture feature delayed | Spike in weeks 4 to 6 before committing | Question 3 |
| Camera or microphone permission refused | Feature unavailable | App works fully by touch; explains what each permission enables | NFR-9, FR-33 |
| Users trust a wrong conversion | Failed bake | Show unit always; mark approximations; read result aloud | FR-22, FR-23 |

---

## 16. Appendix A: Initial Voice Command Set

**Navigation:** "Next step," "Previous step," "Repeat step," "Go to step [number]," "Read step."

**Timers:** "Start timer [name], [duration]," "How much time is left," "Repeat timers," "Pause timer [name]," "Dismiss timer [name]."

**Conversion:** "Convert [amount] [unit] to [unit]," with an optional ingredient (for example, "Convert 200 grams of flour to cups").

**Control:** "Stop listening," "Go back," "Help."

**Wake & Activation Design:**
- **Hands-Free Active Session:** While a recipe is actively running in cooking mode, continuous listening or an optional wake-phrase trigger ("Hey CookWave" / "Chef") can be toggled to eliminate physical screen touches entirely.
- **Audio Prompts:** Low-pitch subtle tone for activation; double click tone for command execution; gentle error sweep for unrecognised input.

Each command should be tested for recognition in Phase 3 and refined based on the results.

---

## 17. Open Questions & Recommended Directions

These need decisions from the team or the instructor before the design is finalised.

**Question 1:** Should the app work fully offline for recipes already opened, or is an internet connection always required? This affects the backend design and NFR-3.
> **Recommended Direction:** Enable offline caching (via SQLite / AsyncStorage) for opened recipes so that users never lose instructions when kitchen Wi-Fi is spotty. Network is only needed for initial library sync.

**Question 2:** Will recipes be created by the team as seed content, or can users submit their own? This affects FR-24 and the data model.
> **Recommended Direction:** Curated seed dataset (bundled JSON / SQLite) for version 1. User creation adds unnecessary complexity to Phase 4 & 5 HCI evaluations without improving core hands-free testing.

**Question 3:** Has the team confirmed that MediaPipe hand tracking runs inside a React Native app without a custom native module? If not, should gesture control be reduced to a single gesture for version 1?
> **Recommended Direction:** Spike during Week 4 using `@tensorflow/tfjs-react-native` or VisionCamera with a native frame processor bridge. If performance drops below 30 FPS, restrict gestures to left/right swipe and palm hold using a lightweight optical-flow or bounding-box heuristic.

**Question 4:** Which speech recognition approach will be used on each platform, and does it require a network connection? This affects NFR-1 and NFR-8.
> **Recommended Direction:** Use native on-device speech recognition (`@react-native-voice/voice` utilizing iOS Speech Framework and Android SpeechRecognizer in offline-capable mode) to achieve sub-1.5s latency (NFR-1) and preserve privacy (NFR-8).

**Question 5:** Is English the only language for version 1, or should Urdu voice commands be included? This matters for the Pakistani context of the course and affects the speech and text-to-speech setup.
> **Recommended Direction:** English primary for V1 prototype evaluation, but design the command parsing dictionary with phoneme/synonym mapping to support common Roman Urdu kitchen terms (e.g., "agla step", "namak", "chammach").

**Question 6:** Is a separate tablet layout needed in version 1, or can tablets use the phone layout scaled up?
> **Recommended Direction:** Single responsive layout utilizing Flexbox. On tablets (≥768px wide), display a split view: left side persistent timers & ingredient panel, right side active step card.

**Question 7:** What is the minimum number of recipes for the prototype and final evaluation? A suggestion is 20 to 30 recipes across at least four categories.
> **Recommended Direction:** 15–20 high-quality recipes across 4 diverse categories (Baking, Quick Dinners, Stove-top, Beverages/Desserts) with structured timing and unit tags.

**Question 8:** Are accounts and sync (FR-30) required for version 1, or can they be deferred? Deferring simplifies the backend and privacy work.
> **Recommended Direction:** Defer cloud accounts to future milestones. Implement guest-first local storage (AsyncStorage) for favorites and preferences to streamline user onboarding.

**Question 9:** Who is the audience for the final presentation, and do they expect a working app or a high-fidelity prototype with partial functionality?
> **Recommended Direction:** Evaluators prioritize demonstrated HCI methodologies, rigorous evaluation data (SUS, task completion, error recovery), and an interactive working demo of core hands-free workflows (Wizard-of-Oz or native app demo).

**Question 10:** Which personas will be validated with real interview data in Phase 2, and what happens if the data contradicts a persona marked **[Assumption]**?
> **Recommended Direction:** Validate Amara (Novice) and Hamza (Multitasking Parent) in Phase 2 kitchen interviews. If interview findings reveal different behavioral pain points, revise persona goals and update requirement priorities before entering Phase 3 prototyping.
