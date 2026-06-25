<div align="center">

# Flappy Bird Web · v2.0

> A faithful, physics-accurate web remake of the classic Flappy Bird — built with a framework-agnostic TypeScript game engine, React UI, and a quality-first toolchain. Tuned to feel exactly right.

[![License: MIT](https://img.shields.io/badge/License-MIT-21d4fd?style=for-the-badge&logo=mit&logoColor=white)](LICENSE)
[![GitHub Repo](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/NOSOLUTIONLOVE/Web_Game_04_Flappy_Brid)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Vitest](https://img.shields.io/badge/Vitest-122%20tests-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

**[English](README.md)** · **[中文](README.zh-CN.md)**

<br />

[Overview](#-overview) · [Features](#-features) · [Quick Start](#-quick-start) · [Architecture](#-architecture) · [Tech Stack](#-tech-stack) · [Testing](#-testing) · [Deployment](#-deployment) · [License](#-license)

</div>

---

## 🌟 Overview

Flappy Bird Web is a browser-based remake of Dong Nguyen's 2013 viral hit, rebuilt from scratch with a focus on **game feel**, **code quality**, and **framework-agnostic engine design**. Every physical constant matches the original product spec (PRD-04 §3.2): gravity `1200 px/s²`, jump impulse `-400 px/s`, max fall `600 px/s`, pipe speed `200 px/s`, gap `220 px`.

This project is the 4th entry in a personal web-game series and represents the **v2.0 "quality-first" stack** — meaning the engine is fully decoupled from React, covered by 122 unit tests, and built with strict TypeScript end-to-end.

### Why this project matters

- **Game feel is hard.** Reproducing the "one-tap-one-flap" responsiveness within a single 16 ms frame requires a fixed-timestep accumulator loop, input debouncing, and forgiving hitboxes — all implemented here.
- **Engine/UI separation.** The `engine/` directory is pure TypeScript with zero React dependencies, so it can be unit-tested in isolation or ported to any framework.
- **Production-grade tooling.** Vite, TypeScript strict mode, ESLint, Prettier, Vitest, Tailwind, shadcn/ui — the same stack you'd use for a real product.

---

## 🎯 Features

### Core Gameplay
- **Faithful physics** — gravity, jump impulse, and max fall speed tuned to the original spec
- **Fixed-timestep loop** — 60 Hz physics accumulator, frame-rate independent
- **Forgiving hitboxes** — collision box is smaller than the visual sprite for fair play
- **Bird rotation** — tilt maps from velocity (`-25°` ascending → `90°` diving)
- **Wing animation** — 3-frame cycle at 8 FPS
- **Scrolling ground** — seamless infinite texture scroll
- **Pipe system** — randomized gap heights with margin constraints, spawn every `1.7 s`

### Content & Variety
- **3 themes** — Day (bright), Dusk (orange-red), Night (starry sky)
- **3 bird skins** — Yellow Bird, Bat, Paper Plane
- **3 difficulty modes** — Easy (no speed-up), Classic (standard), Hard (faster acceleration)
- **Progressive difficulty** — every 10 points: pipe speed `+5%`, spawn interval `-5%`
- **Parallax background** — three-layer depth (far / mid / near)

### Audio
- **5 Web Audio synthesized SFX** — flap, score, hit, die, swoosh — no audio files needed
- **Mute toggle** persisted across sessions

### Input & Accessibility
- **Dual input** — keyboard + mouse + touch
- **Touch debounce** — 200 ms anti-double-tap with `touch-action: manipulation`
- **Keyboard shortcuts** — Space / ↑ / W / Enter / P / R / M

### Persistence
- **High score** saved to `localStorage`
- **Settings persisted** — theme, skin, difficulty, audio preference

---

## 🎹 Controls

| Key / Action | Effect |
| --- | --- |
| `Space` / `↑` / `W` / `Enter` / Click / Tap | Flap · Start · Restart |
| `P` | Pause / Resume |
| `R` | Restart |
| `M` | Toggle mute |

> **Mobile:** Tap anywhere on the screen to flap. Inputs are debounced to 200 ms to prevent accidental double-flaps.

---

## 🚀 Quick Start

```bash
# Clone the repository
git clone git@github.com:NOSOLUTIONLOVE/Web_Game_04_Flappy_Brid.git
cd Web_Game_04_Flappy_Bird

# Install dependencies and start the dev server
cd flappybird
npm install
npm run dev
```

Open http://127.0.0.1:5176/ in your browser and start flapping.

### Prerequisites
- **Node.js** `>= 18`
- **npm** (ships with Node)

---

## 📦 Installation

The game source lives in the [`flappybird/`](flappybird/) subdirectory.

```bash
cd flappybird
npm install
```

No global packages required. All tooling (Vite, TypeScript, Vitest, ESLint, Prettier) is local to the project.

---

## 📖 Usage

### Development

```bash
npm run dev          # Start Vite dev server (port 5176)
npm run build        # Type-check + production build → dist/
npm run preview      # Preview the production build (port 4176)
```

### Quality Gates

```bash
npm run type-check   # TypeScript strict mode, no emit
npm run lint         # ESLint over .ts / .tsx
npm run lint:fix     # Auto-fix lint issues
npm run format       # Prettier write
npm run test         # Run the 122-test Vitest suite once
npm run test:watch   # Watch mode for TDD
```

---

## 🏛️ Architecture

The project follows a strict **three-layer separation** to keep the game engine framework-agnostic and testable in isolation.

```
┌─────────────────────────────────────────────────────────┐
│  React UI Layer                                          │
│  ├─ HUD              (score / high score display)        │
│  ├─ MainMenu         (start screen)                      │
│  ├─ PauseOverlay     (pause screen)                      │
│  ├─ GameOverModal    (result + restart)                  │
│  └─ SettingsPanel    (theme / skin / difficulty / audio) │
└────────────────────────┬────────────────────────────────┘
                         │  subscribe to store state
                         ▼
┌─────────────────────────────────────────────────────────┐
│  Zustand Store  (useGameStore)                           │
│  Persists: highScore · theme · skin · difficulty · audio │
└────────────────────────┬────────────────────────────────┘
                         │  actions → engine
                         │  callbacks ← engine
                         ▼
┌─────────────────────────────────────────────────────────┐
│  Game Engine  (pure TypeScript, zero React deps)         │
│  ├─ GameEngine      main loop + state machine            │
│  ├─ Renderer        Canvas 2D rendering                  │
│  ├─ Input           keyboard + touch                     │
│  ├─ Bird / Pipe / Background / Ground  (entities)        │
│  ├─ CollisionSystem / PipeSystem / ScoreSystem           │
│  ├─ AudioSystem     Web Audio synthesis                  │
│  └─ themes/ skins/  visual configuration                 │
└─────────────────────────────────────────────────────────┘
```

### Design principles

1. **Engine is pure TS** — no React imports, no JSX. Runs in Node for unit tests.
2. **Store bridges UI ↔ engine** — UI dispatches actions that call engine methods; engine emits state changes via callbacks.
3. **UI only subscribes** — React components never touch the engine directly; they read from the store.

---

## 🛠️ Tech Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Build tool | Vite 5 | Fast HMR, ESM-native, zero-config TS |
| Language | TypeScript 5 (strict) | End-to-end type safety |
| UI framework | React 18 | Component model, hooks |
| Styling | Tailwind CSS 3 + shadcn/ui | Utility-first + accessible primitives |
| State | Zustand 4 + persist | Minimal boilerplate, localStorage sync |
| Animation | Framer Motion | UI transitions (menus, modals) |
| Rendering | Canvas 2D | Pixel-precise game rendering |
| Audio | Web Audio API | Synthesized SFX, no asset files |
| Forms | React Hook Form + Zod | Type-safe settings validation |
| Testing | Vitest + happy-dom + @testing-library/react | 122 unit tests, jsdom-free |
| Linting | ESLint + Prettier | Code style consistency |

---

## 📁 Project Structure

```
Web_Game_04_Flappy_Brid/
├── .github/
│   └── workflows/
│       └── ci.yml                 ← GitHub Actions CI (type-check + lint + test)
├── README.md                      ← You are here (English)
├── README.zh-CN.md                ← Chinese version
├── PRD-FlappyBird.md              ← Product requirements document
└── flappybird/                    ← Game source
    ├── public/
    │   └── favicon.svg
    ├── src/
    │   ├── components/            ← React UI layer
    │   │   ├── ui/                ← shadcn/ui primitives
    │   │   ├── __tests__/         ← React component tests
    │   │   ├── FlappyCanvas.tsx   ← Canvas mount + EngineContext
    │   │   ├── HUD.tsx            ← Top status bar
    │   │   ├── MainMenu.tsx       ← Start screen
    │   │   ├── PauseOverlay.tsx   ← Pause overlay
    │   │   ├── GameOverModal.tsx  ← Game-over modal
    │   │   ├── SettingsPanel.tsx  ← Settings drawer
    │   │   ├── Overlays.tsx       ← Overlay state router
    │   │   └── Footer.tsx         ← Keyboard shortcut legend
    │   ├── engine/                ← Framework-agnostic game engine
    │   │   ├── GameEngine.ts      ← Main loop + state machine
    │   │   ├── Renderer.ts        ← Canvas 2D renderer
    │   │   ├── Input.ts           ← Keyboard + touch input
    │   │   ├── types.ts           ← Shared engine types (AABB, etc.)
    │   │   ├── entities/          ← Bird, Pipe, Background, Ground
    │   │   ├── systems/           ← Collision, Pipe, Score systems
    │   │   ├── themes/            ← 3 themes (day / dusk / night)
    │   │   ├── skins/             ← 3 bird skins
    │   │   └── __tests__/         ← Engine unit tests
    │   ├── store/
    │   │   └── useGameStore.ts    ← Zustand global state
    │   ├── config/
    │   │   ├── index.ts           ← CONFIG constants + Zod schema
    │   │   └── difficulty.ts      ← Difficulty presets
    │   ├── lib/
    │   │   ├── audio.ts           ← Web Audio synthesis
    │   │   ├── storage.ts         ← localStorage wrapper
    │   │   └── utils.ts           ← cn / mapRange / clamp
    │   ├── test-setup.ts              ← Vitest setup (jest-dom matchers)
    │   ├── App.tsx
    │   ├── main.tsx
    │   └── index.css
    ├── .husky/
    │   ├── pre-commit             ← lint-staged hook
    │   └── commit-msg             ← commitlint hook
    ├── commitlint.config.cjs      ← Conventional Commits config
    ├── vercel.json                ← Vercel deploy config
    ├── vite.config.ts
    ├── vitest.config.ts
    ├── tailwind.config.ts
    ├── tsconfig.json
    └── package.json
```

---

## 💡 Key Design Decisions

### Physics (PRD-04 §3.2)

All tunable parameters live in a single source of truth — [`flappybird/src/config/index.ts`](flappybird/src/config/index.ts) — validated at runtime by a Zod schema.

| Parameter | Value | Notes |
| --- | --- | --- |
| Gravity | `1200 px/s²` | Downward acceleration |
| Jump impulse | `-400 px/s` | Instant upward velocity |
| Max fall speed | `600 px/s` | Prevents runaway acceleration |
| Pipe speed | `200 px/s` | Leftward scroll |
| Pipe gap | `220 px` | Vertical clearance |
| Spawn interval | `1.7 s` | Time between pipe pairs |
| Bird rotation | `-25°` → `90°` | Mapped from velocity |
| Timestep | `1/60 s` | Fixed accumulator loop |

### Forgiving hitbox

The collision box (`24×24`) is intentionally smaller than the visual sprite (`34×24`) so near-misses feel fair rather than cheap.

### Progressive difficulty

Every 10 points the engine nudges two knobs:
- Pipe speed `+5%` (capped at `320 px/s`)
- Spawn interval `-5%` (floored at `1.0 s`)

Easy mode disables speed-up; Hard mode accelerates faster. See [`flappybird/src/config/difficulty.ts`](flappybird/src/config/difficulty.ts).

### Theme & skin switching

Themes and skins are plain data objects. Switching them mutates store state → engine calls `applyTheme()` / `applySkin()` → next render frame picks up the new visuals. No remount, no flicker.

### Touch input

- Listens on `touchstart` (not `click`) for sub-100 ms response
- 200 ms debounce prevents double-flap from multi-touch
- `touch-action: manipulation` disables double-tap zoom

---

## 🧪 Testing

The project ships with **122 unit tests** running on Vitest + happy-dom — no browser required.

```bash
cd flappybird
npm run test
```

| Suite | Tests | Coverage |
| --- | --- | --- |
| `Bird` | 25 | Physics, rotation mapping, wing animation, hitbox |
| `Pipe` | 16 | Movement, off-screen culling, gap logic |
| `CollisionSystem` | 20 | AABB, ground, ceiling, pipe collisions |
| `PipeSystem` | 19 | Spawning, cleanup, scoring, difficulty scaling |
| `GameEngine` | 16 | State machine, visual config, lifecycle, pause energy saving, score flash |
| `Input` | 7 | Touch debounce, click/touch handler isolation |
| `GameOverModal` | 7 | Phase=over rendering, score display |
| `Overlays` | 4 | Phase routing (menu / paused / over) |
| `HUD` | 8 | Score display, NEW badge, audio toggle |

Engine tests run fast and deterministically in Node; UI tests use `@testing-library/react` with a mock `EngineContext` wrapper.

---

## 🚢 Deployment

The project ships with a production-ready [`flappybird/vercel.json`](flappybird/vercel.json) that configures:
- Build command: `npm run build`
- Output directory: `dist`
- Long-term caching for `/assets/*` (`max-age=31536000, immutable`)
- Security headers (`X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`)

### Deploy to Vercel

```bash
cd flappybird
vercel --prod
```

Or connect the GitHub repo to Vercel for automatic deploys on push.

### Deploy anywhere static

```bash
cd flappybird
npm run build      # outputs to dist/
# Serve dist/ from any static host (Netlify, GitHub Pages, Cloudflare Pages, S3, etc.)
```

---

## ⚡ Performance

- **Stable 60 FPS** — fixed-timestep physics decoupled from render rate
- **No asset downloads** — all visuals are Canvas-drawn, all SFX are Web Audio synthesized
- **Tiny bundle** — Vite tree-shaking + code splitting
- **Instant input** — flap response within a single frame (`≤ 16 ms`)

---

## 🗺️ Roadmap

- [ ] Online leaderboard
- [ ] Additional skins & themes
- [ ] Gamepad support
- [ ] Replay system

---

## ❓ FAQ

**Q: Why is the engine separate from React?**
A: So it can be unit-tested in Node without a DOM, and ported to other frameworks (Vue, Svelte, vanilla) without rewriting game logic.

**Q: Why synthesized audio instead of MP3 files?**
A: Zero asset weight, instant load, and the SFX are simple enough that Web Audio oscillators sound great.

**Q: How are physics kept frame-rate independent?**
A: A fixed-timestep accumulator runs the simulation at exactly 60 Hz regardless of the display refresh rate; the renderer interpolates between physics steps.

---

## 📖 Related Documents

- [Product Requirements Document (PRD-04)](PRD-FlappyBird.md) — original spec & acceptance criteria
- [Inner project README](flappybird/README.md) — Chinese technical README for the `flappybird/` package

---

## 📄 License

Released under the **MIT License**. See [LICENSE](LICENSE) for details.

---

<div align="center">

**If this project helps you, please give it a ⭐ Star!**

[GitHub](https://github.com/NOSOLUTIONLOVE/Web_Game_04_Flappy_Brid) · [Issue Feedback](https://github.com/NOSOLUTIONLOVE/Web_Game_04_Flappy_Brid/issues)

</div>
