# Testing & Verification Guide — AirAware AI

## Test Runner & Configuration
- **Framework:** Vitest (`vitest.config.ts` with `esbuild.jsx: "automatic"` and `@/*` path resolution)
- **Command:** `npm test` (`vitest run`)

## Test Suites (31 Automated Tests across 5 Suites)
1. `src/lib/__tests__/cpcb-aqi.test.ts` (10 tests) — Official India CPCB NAQI sub-indices across all 6 pollutants (`PM2.5`, `PM10`, `NO2`, `SO2`, `CO`, `O3`), category mapping, wind compass, inversion risk, trip/energy CO2 impact formulas, EPA-referenced PM2.5 exposure dose calculations, AI recommendation time slots, daily routine slots, smart alerts, and AirBuddy jogging safety.
2. `src/lib/__tests__/security-and-cache.test.ts` (5 tests) — HTML escaping for Leaflet popup XSS prevention, prompt injection sanitization, sliding-window rate limiter enforcement, `TtlCache` expiration, and LRU eviction.
3. `src/lib/__tests__/api-routes.test.ts` (6 tests) — End-to-end Route Handler verification for `/api/health`, `/api/locations`, `/api/air-quality`, `/api/recommendations`, `/api/routine`, `/api/chat`, `400` validation rejections, `413` oversized body limits, and `429` rate-limiting.
4. `src/lib/__tests__/rule-engine.test.ts` (4 tests) — Persona adaptation across high/low AQI cities, routine habit comparison fields, AirBuddy emergency `108 / 112` & window/PM2.5 explanations, 5 indoor rooms, and AQI-gated walking/cycling alternatives.
5. `src/lib/__tests__/accessibility-and-ui.test.tsx` (6 tests) — SSR component rendering checks for skip-to-content link, `<main id="main-content">`, `aria-current="page"`, `.sr-only` twin data tables on charts, `role="progressbar"`, `role="checkbox"`, `role="log"`, emergency `108 / 112` guidance, houseplant scientific disclaimer, and `ErrorBoundary`.
