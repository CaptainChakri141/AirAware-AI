# Code Quality & Architecture Audit — AirAware AI

## 1. Strict TypeScript Configuration (`tsconfig.json`)
- `"strict": true`
- `"noUnusedLocals": true`
- `"noUnusedParameters": true`
- `"noImplicitReturns": true`
- `"noFallthroughCasesInSwitch": true`
- Centralized domain contracts in `src/types/airaware.ts` and zero `any` types in application code or Zod validation (`src/lib/validation.ts`).

## 2. Layered Separation of Concerns
- **Pure Mathematical Engines (`src/lib/`)**:
  - `cpcb-aqi.ts`: Official India CPCB NAQI piecewise linear interpolation across `PM2.5`, `PM10`, `NO2`, `SO2`, `CO`, and `O3`, wind direction formatting, and atmospheric inversion risk.
  - `impact-calculator.ts`: Transparent trip and India-grid (`0.71 kg CO2/kWh`) abatement calculations.
  - `exposure-calculator.ts`: EPA-referenced daily inhaled `PM2.5` exposure dose estimator (`calculateDailyPm25Exposure`).
- **Dual-Mode Transport & AI Boundary (`src/lib/`)**:
  - `ai-engine.ts` (Server-only): Imports `@google/genai`, isolates `GEMINI_API_KEY`, validates structured JSON outputs with Zod, and falls back to deterministic guidance on errors.
  - `rule-engine.ts` & `client-api.ts` (Client-safe): Enables zero-secret static GitHub Pages operation while keeping Node/Vercel server APIs intact.
- **Fault Isolation (`src/components/ErrorBoundary.tsx`)**:
  - Wraps `<main>` views and `AqiMap` so transient rendering or third-party widget failures degrade gracefully with a retry action rather than crashing the entire application.
- **Linting & Formatting Hygiene**: ESLint 9 flat config (`eslint.config.mjs` extending `eslint-config-next/core-web-vitals` + `eslint-config-next/typescript` + `jsx-a11y` + React 19 Compiler rules) passes with **0 errors and 0 warnings** (`npm run lint`). `.editorconfig` enforces UTF-8, LF line endings, and 2-space indentation.
