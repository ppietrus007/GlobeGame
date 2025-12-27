
# Globe Game Web App — Agent Build Spec (Checklist + Staged Milestones)

<!--
AGENT INSTRUCTIONS
- Work stage-by-stage. Do NOT start a later stage unless explicitly asked.
- As you complete each task, change its checkbox from [ ] to [x].
- Keep commits small and descriptive. After finishing a stage, summarize what was delivered and how to run it.
- If you must deviate from this spec, write a short "Spec deviations" note in the PR/summary.
-->

## 0) Overview

### Goal
Build a web app with a 3D spinning globe for learning world geography. The app supports:
1) **Browse** mode (explore with labels + capitals),
2) **Label Country Quiz** mode (globe highlights a country; user guesses),
3) **Find a Country** mode (country name shown; user clicks it on the globe).

Stage 1 delivers a playable MVP with **Browse + Label Country Quiz (MCQ)** using local data and no backend.

### Primary UX Pillars
- Smooth 3D globe interactions (rotate/zoom, animated camera moves)
- Clear study-set controls (continent + country checklist)
- Fast gameplay loop (spin → stop → answer → reveal → next)
- Extendable architecture for typed answers, tracking, and multiplayer later

---

## 1) Tech Stack (Recommended)

### Frontend
- React + Vite + TypeScript
- Tailwind CSS (for fast UI)
- Globe rendering: `react-globe.gl` (Three.js under the hood)
- State: React state for MVP; optionally add Zustand in later stages

### Data
- Countries: TopoJSON/GeoJSON with ISO codes and names
- Capitals: JSON list with country ISO + capital name + lat/lon
- Continent mapping: JSON keyed by ISO code

### Storage
- Stage 1: no persistent user tracking beyond settings in localStorage
- Later: local stats, then server-backed stats

### Deployment
- Stage 1+: Vercel or Netlify (static)

---

## 2) Functional Requirements (MVP Scope)

### Modes
**A) Mode Selector**
- On startup show 3 big mode cards: Browse / Label Country Quiz / Find a Country (disabled until later stage).

**B) Browse Mode**
- Globe shows country outlines.
- Country labels can be shown on hover; optional toggle "Always show labels".
- Capitals shown as pins; optional toggle for capital labels.
- Clicking a country shows a small info panel: country name + capital name.

**C) Label Country Quiz (MCQ)**
- During the question: country labels hidden (unless explicitly allowed by difficulty toggle).
- App selects a target country from the study set.
- Globe spins then stops centered on target; target country highlighted.
- Multiple choice answers (4 options):
  - 1 correct
  - 2 neighbor countries if possible
  - 1 similar-name country if possible (fallbacks described below)
- After answer:
  - show correct/incorrect feedback
  - reveal country name + capital name briefly (or until Next)
- Session ends after N questions (10 default) with results screen.

### Study Set
- User selects: World or Continent.
- Then can check/uncheck countries in the set, with:
  - Search
  - Select all
  - Select none
- Selection is saved in localStorage.

---

## 3) Data & Algorithms

### 3.1 Country Selection
- Random uniform sampling from enabled countries.
- Avoid repeats within last 3 questions (simple recent buffer).

### 3.2 Camera Targeting
- Use precomputed centroids (lat/lon) per country for camera "center on country".
- If centroid missing, compute approximate centroid from polygon bounding box center at runtime (fallback).

### 3.3 Multiple Choice Distractors
Construct options as:
1) Correct answer
2) Neighbor countries (up to 2)
3) Similar-name country (up to 1)
Fallback order if insufficient:
- Fill from same continent / enabled set
- Ensure unique options and avoid extremely tiny/rare territories if excluded

Neighbor sources:
- Stage 1: use prebuilt neighbor list JSON (checked in to repo)
- Later stages can compute neighbors from geometry (build step)

Similar-name sources:
- Stage 1: use prebuilt similar-name list JSON
- Later: compute with phonetic + string similarity

---

## 4) Repo Structure (Suggested)

- `src/`
  - `app/` (routing + top-level layout)
  - `modes/`
    - `browse/`
    - `label-quiz/`
    - `find-country/` (later)
  - `components/`
    - `GlobeView.tsx`
    - `ModeSelector.tsx`
    - `SettingsPanel.tsx`
    - `GameHud.tsx`
  - `data/`
    - `countries.topojson` (or geojson)
    - `capitals.json`
    - `continents.json`
    - `neighbors.json`
    - `similar_names.json`
  - `lib/`
    - `geo.ts` (centroids, picking, camera utils)
    - `quiz.ts` (option generation)
    - `storage.ts` (localStorage helpers)
  - `types/`

---

# STAGES

> IMPORTANT: Each stage is self-contained. Do not start a later stage unless asked.

---

## STAGE 1 — MVP: Browse + Label Country Quiz (MCQ)

### Deliverable
A runnable local web app with mode selector, browse mode, and label-country multiple-choice quiz mode. Data is local JSON/TopoJSON. Settings stored in localStorage. No backend.

### Tasks

#### 1. Project setup
- [x] Initialize repo with Vite React + TypeScript
- [x] Add Tailwind CSS
- [x] Add basic routing (React Router or simple mode state; either is OK)
- [x] Add formatting/linting (ESLint + Prettier) and ensure `npm run lint` passes

#### 2. Data ingestion (local files)
- [x] Add country geometry dataset (TopoJSON or GeoJSON) with ISO codes
- [x] Add capitals dataset JSON keyed by ISO (capital name + lat/lon)
- [x] Add continent mapping JSON keyed by ISO
- [x] Add neighbors.json and similar_names.json (minimal starter coverage is OK)
- [x] Implement a `DataRegistry` loader that validates required fields exist (fail-fast in dev)

#### 3. Globe rendering foundation
- [x] Implement `GlobeView` component using `react-globe.gl`
- [x] Render globe with country outlines (polygon/hex layer acceptable)
- [x] Enable user interaction: drag rotate + scroll zoom
- [x] Add capital markers as points/pins
- [x] Add hover tooltip for country name (Browse mode)

#### 4. Picking + click interactions (Browse)
- [x] Implement country click selection (identify clicked polygon and ISO code)
- [x] Show info panel: country name + capital name (if known)
- [x] Implement toggles:
  - [x] Show/Hide capitals
  - [x] Show/Hide capital labels
  - [x] Show labels on hover vs always show labels

#### 5. Settings: Study set selection
- [x] Implement Settings panel (modal or sidebar) with:
  - [x] Continent dropdown (World + continents)
  - [x] Search box for countries
  - [x] Checkbox list for countries (enabled set)
  - [x] Select all / Select none
- [x] Persist settings to localStorage and load on startup
- [x] Guardrail: if user disables all countries, show error and prevent starting quiz

#### 6. Label Country Quiz mode (MCQ gameplay loop)
- [x] Create `LabelCountryQuiz` mode screen with:
  - [x] Start button
  - [x] Question counter (e.g., 1/10)
  - [x] Score counter
- [x] Implement target selection from enabled countries with recent-repeat avoidance
- [x] Implement “spin then stop” animation:
  - [x] Spin for ~1–2s
  - [x] Smoothly rotate to target centroid lat/lon and stop
- [x] Implement country highlight for target (fill or thicker outline)
- [x] Hide labels during question (override Browse toggles while in quiz)

#### 7. MCQ generation
- [x] Implement `generateOptions(targetISO, enabledSet)`:
  - [x] Include correct answer
  - [x] Add up to 2 neighbors from neighbors.json that are in enabled set
  - [x] Add 1 similar-name from similar_names.json that is in enabled set
  - [x] Fill remainder from enabled set (same continent preferred)
  - [x] Shuffle and return 4 options total
- [x] Add UI: 4 answer buttons
- [x] Handle answer selection:
  - [x] Mark correct/incorrect
  - [x] Reveal correct country + capital name
  - [x] Add Next button (or auto-advance after short delay)

#### 8. Results screen
- [x] End after N questions (default 10, configurable later)
- [x] Show final score
- [x] Show list of missed countries (name + capital)
- [x] Play again (restart quiz)
- [x] Back to mode selector

#### 9. Quality & polish (Stage 1)
- [x] Basic responsive layout (desktop first; doesn’t need to be perfect on mobile yet)
- [x] Ensure app works in Chrome + Safari
- [x] Add loading states (data/globe load)
- [x] Add minimal error boundaries for missing data
- [x] Provide `README.md` with:
  - [x] install/run steps
  - [x] brief description of data sources used
  - [x] how to add/update datasets

### Stage 1 Acceptance Criteria
- Browse mode: globe renders, hover tooltips work, clicking a country shows info panel, toggles work.
- Quiz mode: globe spins/stops on a highlighted country, labels are hidden during question, MCQ works with neighbor/similar distractors, results screen works.
- Settings: continent + country selection saved and applied to quiz.

---

## STAGE 2 — Find a Country (click gameplay)

### Deliverable
A new mode where the prompt shows a country name and the user must locate and click it on the globe.

### Tasks
- [ ] Add mode card: Find a Country (enabled)
- [ ] Implement prompt UI (country name, optional flag placeholder)
- [ ] Select target country from enabled set
- [ ] Clicking a country:
  - [ ] If correct: success feedback + show capital marker/name
  - [ ] If wrong: error feedback (optionally allow retry)
- [ ] Add optional hint button:
  - [ ] Highlight continent / hemisphere
- [ ] Add session scoring (attempts, time optional)
- [ ] Results screen for this mode

### Acceptance Criteria
- User can successfully play a “find and click” session with clear feedback.

---

## STAGE 3 — Better distractors + data build step

### Deliverable
Automated generation of neighbors + similar-name lists, reducing manual data maintenance.

### Tasks
- [ ] Add build script (Node) to compute:
  - [ ] Centroids for all countries
  - [ ] Neighbor adjacency graph (shared border detection)
  - [ ] Similar-name candidates (phonetic + string similarity)
- [ ] Output JSON files into `src/data/generated/`
- [ ] Wire app to prefer generated data, fallback to manual
- [ ] Add docs for regenerating data

---

## STAGE 4 — Local progress tracking + spaced repetition

### Deliverable
Per-country performance tracking in localStorage and smarter question selection.

### Tasks
- [ ] Store per-country stats locally:
  - [ ] attempts, correct, lastSeen
- [ ] Add “weak countries” list in results/settings
- [ ] Add selection weighting:
  - [ ] more frequently pick low-accuracy and not-seen-recently
- [ ] Add optional “Focus mode” toggle (only weak countries)

---

## STAGE 5 — Typed answer mode + alias handling

### Deliverable
Label quiz supports typed answers with robust matching.

### Tasks
- [ ] Add typed-answer UI
- [ ] Implement normalization:
  - [ ] lowercase/trim
  - [ ] diacritics-insensitive
  - [ ] punctuation-insensitive
- [ ] Add aliases dataset (USA, UAE, Czechia/Czech Republic, etc.)
- [ ] Add “did you mean” suggestion for near matches

---

## STAGE 6 — Accounts + backend (Supabase recommended)

### Deliverable
User accounts and persistent tracking synced to Postgres.

### Tasks
- [ ] Add auth provider (Supabase Auth / Clerk)
- [ ] Create DB schema: users, attempts, sessions, country_stats
- [ ] Implement API layer (Supabase client or API routes)
- [ ] Sync attempts + session summaries to backend
- [ ] Add profile screen: stats over time

---

## STAGE 7 — Multiplayer (async first, realtime later)

### Deliverable
Shareable challenges; optional realtime head-to-head.

### Tasks
- [ ] “Challenge link” (same seed/questions)
- [ ] Leaderboard for daily challenge
- [ ] Optional realtime 1v1 via websockets

---

## Appendix A — Open Questions (Non-blockers)
- Disputed territories handling: default to dataset conventions.
- Whether labels are ever shown during quiz: default NO.
- Whether to accept abbreviations in typed mode: later (aliases).

