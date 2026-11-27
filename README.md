<div align="center">

# 🌿 AirAware AI

### *Breathe Smarter. Live Healthier. Build Cleaner Communities.*

An intelligent, full-stack environmental health and sustainability platform built for Indian urban households, students, commuters, and neighborhoods navigating severe winter smog and urban air pollution.

[![Next.js](https://img.shields.io/badge/Next.js-15-0f172a?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-0284c7?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-1d4ed8?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-059669?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Standard](https://img.shields.io/badge/AQI_Standard-India_CPCB_NAQI-113C2E?style=for-the-badge)](#india-cpcb-naqi-methodology)
[![Tests](https://img.shields.io/badge/Vitest-17%2F17_Passing-16a34a?style=for-the-badge&logo=vitest)](#4-testing)

</div>

---

## Table of Contents

- [Overview & Mission](#-overview--mission)
- [System Architecture](#-system-architecture)
- [Engineering Parameters & Quality Standards](#-engineering-parameters--quality-standards)
  - [1. Code Quality](#1-code-quality)
  - [2. Security](#2-security)
  - [3. Efficiency](#3-efficiency)
  - [4. Testing](#4-testing)
  - [5. Accessibility (WCAG 2.1 AA)](#5-accessibility-wcag-21-aa)
  - [6. Problem Statement Alignment](#6-problem-statement-alignment)
- [India CPCB NAQI Methodology](#-india-cpcb-naqi-methodology)
- [All 10 Application Modules](#-all-10-application-modules)
- [Demo Personas & Simulation Mode](#-demo-personas--simulation-mode)
- [API Endpoints Reference](#-api-endpoints-reference)
- [Database Schema (Supabase PostgreSQL)](#-database-schema-supabase-postgresql)
- [Project Structure](#-project-structure)
- [Local Setup & Configuration](#-local-setup--configuration)
- [Deployment (Vercel + Supabase)](#-deployment-vercel--supabase)
- [Scientific & Safety Guardrails](#-scientific--safety-guardrails)

---

## 🌍 Overview & Mission

Most air quality tools stop at displaying raw numbers. **AirAware AI** transforms live environmental telemetry and weather dispersion patterns into **practical, personalized everyday actions**:

- Computes **India's official CPCB National Air Quality Index (NAQI 0–500)** directly from live pollutant concentrations (`PM2.5`, `PM10`, `NO2`, `SO2`, `CO`, `O3`) via Open-Meteo APIs—never mixing US EPA numbers with Indian health categories.
- Collects **11 household, commute, ventilation, and sustainability attributes** to tailor Morning, Afternoon, Evening, and Nighttime actions via **Google Gemini AI** (with a transparent, deterministic environmental safety fallback when no API key is set).
- Delivers interactive **Daily Routine Scheduling**, **Room-by-Room Indoor Air Optimization**, **Sustainable Alternatives**, **Transparent Impact Calculations**, **Privacy-Safe Community Challenges**, **Smart Alerts**, **Interactive Learning Diagrams**, and the **AirBuddy AI** conversational assistant.

---

## 🏗 System Architecture

```mermaid
flowchart LR
    User["User Browser<br/>(Desktop 3-Col / Mobile Nav)"] -->|"HTTPS + Strict CSP"| App["Next.js 15 App Router<br/>(SSR + Dynamic Client Modules)"]

    App -->|"GET /api/air-quality<br/>GET /api/locations"| EnvAPI["Environmental Routes<br/>(Zod + Rate Limiter)"]
    App -->|"POST /api/recommendations<br/>POST /api/routine<br/>POST /api/chat"| AiAPI["AI & Planning Routes<br/>(Zod + Prompt Sanitizer)"]

    EnvAPI -->|"5m / 1h TTL Cache"| Cache["In-Memory TtlCache"]
    EnvAPI -->|"Live Fetch"| OpenMeteo["Open-Meteo Air Quality,<br/>Weather & Geocoding APIs"]
    EnvAPI -->|"Offline Fallback"| Demo["Clearly Labeled DEMO DATA<br/>(Delhi, Mumbai, BLR, HYD)"]

    AiAPI -->|"GEMINI_API_KEY set"| Gemini["Google Gemini API<br/>(JSON Schema + System Rules)"]
    AiAPI -->|"Unconfigured / Fallback"| Rules["Deterministic Environmental<br/>Safety Engine"]

    App <-->|"Optional Auth + Persistence"| Supabase["Supabase Auth & PostgreSQL<br/>(13 Tables + RLS)"]
    App <-->|"Zero-Config Fallback"| Local["Browser localStorage"]
```

---

## 🎯 Engineering Parameters & Quality Standards

Every layer of **AirAware AI** was engineered and audited against six core production parameters:

### 1. Code Quality
- **Strict TypeScript (`strict: true`)**: End-to-end domain modeling in [`src/types/airaware.ts`](src/types/airaware.ts) across pollutants, CPCB categories, weather dispersion, 11-field profiles, routines, impact logs, and community records—zero `any` types in application logic or Zod schemas.
- **Single-Responsibility Modular Utilities**:
  - [`src/lib/cpcb-aqi.ts`](src/lib/cpcb-aqi.ts) — Pure CPCB breakpoint math, category mapping, and inversion risk calculation.
  - [`src/lib/impact-calculator.ts`](src/lib/impact-calculator.ts) — Pure, formula-transparent mobility & grid CO2 calculations.
  - [`src/lib/sanitize.ts`](src/lib/sanitize.ts) — Dedicated HTML escaping & prompt sanitization helpers.
  - [`src/lib/ttl-cache.ts`](src/lib/ttl-cache.ts) — Bounded generic TTL cache with automatic eviction.
  - [`src/lib/rate-limit.ts`](src/lib/rate-limit.ts) — Sliding-window IP rate limiter.
  - [`src/lib/validation.ts`](src/lib/validation.ts) — Strict Zod schemas for all API inputs.
- **Clean Component Architecture**: 12 focused React client modules under `src/components/` with shared state orchestrated cleanly in [`src/components/AirAwareApp.tsx`](src/components/AirAwareApp.tsx).

### 2. Security
- **HTTP Security Headers ([`next.config.ts`](next.config.ts))**:
  - `Content-Security-Policy`: Restricts scripts, images (self + OpenStreetMap tiles), connections (self + Open-Meteo, Nominatim, Supabase), `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`.
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(self)`
  - `poweredByHeader: false`
- **Secret Isolation**: `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `DATA_GOV_IN_API_KEY` are strictly server-side (`process.env`) and never exposed to client bundles.
- **DOM XSS Prevention ([`src/components/AqiMap.tsx`](src/components/AqiMap.tsx))**: All dynamic location names and categories injected into Leaflet map popups are escaped via `escapeHtml()` before rendering.
- **Prompt Injection Defense ([`src/lib/ai-engine.ts`](src/lib/ai-engine.ts))**: User-supplied profile fields and questions are cleaned with `sanitizePromptField()` and separated from system rules using Gemini's `systemInstruction` parameter, with strict Zod output parsing.
- **Strict Payload Validation & Rate Limiting**:
  - Bounded Zod schemas reject malformed coordinates, oversized strings, or arbitrary array payloads (`400 Bad Request`).
  - Sliding-window per-IP rate limiting returns `429 Too Many Requests` with `Retry-After` headers across all external/AI routes (`30–60 req/min`).
- **Database Row Level Security ([`supabase/schema.sql`](supabase/schema.sql))**: Owner-scoped RLS policies (`auth.uid() = user_id`) protect all private profile, routine, impact, and notification tables; community leaderboards expose anonymized aliases only.

### 3. Efficiency
- **Server-Side TTL Caching ([`src/lib/environmental-service.ts`](src/lib/environmental-service.ts))**:
  - Live Open-Meteo AQI & weather snapshots cached in-memory for **5 minutes** (keyed by rounded coordinates) with HTTP `Cache-Control: public, max-age=120, stale-while-revalidate=300`.
  - Geocoding & Indian PIN lookups cached for **1 hour** with `Cache-Control: public, max-age=300, stale-while-revalidate=600`.
- **Bundle Splitting & Lazy Loading**:
  - `AqiMap` (Leaflet) and 8 secondary dashboard views (`RoutineModule`, `IndoorAirModule`, `SustainableChoicesModule`, `ImpactTrackerModule`, `CommunityModule`, `LearnModule`, `AirBuddyModule`, `SettingsModule`) load dynamically on demand via `next/dynamic`.
  - **Measured Production Build Optimization**: Reduced initial `/` route First Load JS from **319 kB → 239 kB** (**80 kB / 25% reduction**).
- **Zero Redundant Mount Fetches & Race-Condition Protection**:
  - `AirAwareApp` hydrates directly from Server Component `initialSnapshot` without re-fetching on initial mount.
  - AI recommendations and Daily Routine requests run in parallel (`Promise.all`) guarded by `AbortController` so rapid city/persona switches cancel stale in-flight requests.
  - Multi-city comparison snapshots refresh concurrently in parallel.

### 4. Testing
Verified across unit, security, API route, type-check, and production build suites:

| Suite / Check | Command | Scope Covered | Status |
| :--- | :--- | :--- | :--- |
| **TypeScript Compiler** | `npm run typecheck` | Full strict type-checking across app, APIs & tests | ✅ 0 errors |
| **CPCB & AI Unit Tests** | `npm test` ([`cpcb-aqi.test.ts`](src/lib/__tests__/cpcb-aqi.test.ts)) | CPCB NAQI sub-indices, categories, impact math, recommendations, routines, alerts, AirBuddy safety | ✅ 7/7 passed |
| **Security & Cache Tests** | `npm test` ([`security-and-cache.test.ts`](src/lib/__tests__/security-and-cache.test.ts)) | `escapeHtml` XSS defense, `sanitizePromptField`, sliding-window rate limits, `TtlCache` TTL & eviction | ✅ 5/5 passed |
| **API Route Integration Tests** | `npm test` ([`api-routes.test.ts`](src/lib/__tests__/api-routes.test.ts)) | `/api/health`, `/api/locations`, `/api/air-quality`, `/api/recommendations`, `/api/routine`, `/api/chat` (`200` & `400` validation) | ✅ 5/5 passed |
| **Production Build** | `npm run build` | Next.js 15 optimized server & static bundle compilation | ✅ Passed |

### 5. Accessibility (WCAG 2.1 AA)
- **Keyboard Navigation & Focus Management**:
  - `"Skip to main content"` link targeting `<main id="main-content" tabIndex={-1}>`.
  - Visible `focus-visible:ring-2 focus-visible:ring-emerald-600` outlines across interactive controls, inputs, tabs, and map containers.
  - Replaced non-keyboard-accessible clickable `<div>` elements in city comparisons with semantic `<button type="button">` controls.
- **ARIA & Screen Reader Support**:
  - `aria-current="page"` on active navigation links (desktop sidebar, mobile drawer, and bottom bar).
  - `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, and `Escape` key closing on the 11-field Lifestyle Profile modal and mobile drawers.
  - `aria-live="polite"` on live AQI hero updates, search results, smart alerts, and AirBuddy's `role="log"` conversation feed.
  - `role="progressbar"` (`aria-valuenow/min/max`) on routine completion, `role="checkbox"` (`aria-checked`) on schedule tasks, and `aria-pressed` on filter/room/comparison toggles.
- **Contrast Hygiene**: Upgraded subtle text labels and captions to high-contrast slate/emerald/amber tokens (`text-slate-600`/`text-slate-700` on light surfaces) to maintain WCAG AA readability.

### 6. Problem Statement Alignment
Every module and requirement from the AirAware AI product specification is implemented end-to-end:
- **India CPCB NAQI Only** (with explicit scale badge and formula computation from raw concentrations).
- **All 11 Lifestyle Profile Attributes** editable directly in the profile modal + 3 ready-to-test Indian personas.
- **Morning / Afternoon / Evening / Nighttime** recommendations with all **7 required attributes** (Action, Why, Expected Benefit, Cost, Priority, Environmental Impact, Safety Limitations).
- **6 Smart Alert Triggers**: `severe_aqi`, `rapid_spike`, `poor_forecast`, `unsafe_exercise`, `ventilation_change`, and `inversion_weather`.
- **5 Indoor Room Optimizers** + CADR sizing tool + all 10 indoor air features + explicit houseplant scientific disclaimer.
- **Emergency Guidance** (`108 / 112`) and transparent `DEMO DATA` labeling whenever live APIs are offline or demo mode is enabled.

---

## 📊 India CPCB NAQI Methodology

AirAware AI computes the sub-index $I_p$ for each available pollutant using India Central Pollution Control Board (CPCB) piecewise linear breakpoints:

$$I_p = \frac{I_{HI} - I_{LO}}{BP_{HI} - BP_{LO}} \cdot (C_p - BP_{LO}) + I_{LO}$$

The overall CPCB NAQI is $\max(I_p)$ across `PM2.5`, `PM10`, `NO2`, `SO2`, `CO` (converted from Open-Meteo `ug/m3` to `mg/m3`), and `O3`, identifying the **Prominent Pollutant**:

| CPCB AQI Range | Category | Color Indicator | Core Health Guidance |
| :--- | :--- | :---: | :--- |
| **0 – 50** | **Good** | 🟢 Emerald | Minimal impact; ideal for outdoor exercise & cross-ventilation. |
| **51 – 100** | **Satisfactory** | 🟢 Lime | Minor discomfort possible for sensitive individuals. |
| **101 – 200** | **Moderate** | 🟡 Amber | Breathing discomfort for people with asthma, heart/lung disease, children & seniors. |
| **201 – 300** | **Poor** | 🟠 Orange | Breathing discomfort to most people on prolonged exposure; move cardio indoors. |
| **301 – 400** | **Very Poor** | 🔴 Red | Respiratory illness risk on prolonged exposure; seal windows & run HEPA H13. |
| **401 – 500** | **Severe** | 🟤 Deep Crimson | Health emergency; avoid outdoor exertion and wear sealed N95/FFP2 if travel is unavoidable. |

---

## 🧩 All 10 Application Modules

1. **Overview & Air Quality (`AirQualityModule`, `AqiMap`)**: Hero CPCB AQI gauge, 6 pollutant cards, temperature/humidity/wind/inversion risk, 24h hourly Recharts AreaChart, 7-day average vs. peak BarChart, Indian city & 6-digit PIN search, GPS geolocation (with user consent), multi-city comparison, and Leaflet + OpenStreetMap visualization.
2. **AI Personalized Lifestyle Assistant (`RightAiPanel`)**: 11-attribute profile editor, 3 demo personas, time-of-day filtered recommendations with cost, environmental impact, and safety limitations.
3. **Smart Daily Routine Generator (`RoutineModule`)**: Forecast-aligned 7-slot daily plan (`06:00 AM` to `10:00 PM`) with regenerate, save, activity completion tracking, and **Previous Habit vs. Clean-Air Gain** comparison summary.
4. **Indoor Air Quality Optimizer (`IndoorAirModule`)**: Interactive selector for **Bedroom**, **Living Room**, **Kitchen**, **Children's Room**, and **Office & Study Room**, plus an interactive **HEPA CADR Sizing Calculator** (`4.5 ACH`), ventilation rules, smoke/incense control, dust/cleaning schedules, humidity targets, and monitoring tips.
5. **Sustainable Alternatives Finder (`SustainableChoicesModule`)**: Filterable switches across Transport, Energy, Waste, Cooking, and Consumption with cost comparisons, convenience ratings, AQI safety gates for walking/cycling, and clear `Estimated Impact` badges.
6. **Impact Tracker (`ImpactTrackerModule`)**: Interactive mobility & electricity savings calculator using transparent emission factors (`0.192 kg CO2/km` petrol car, `0.042 kg CO2/pkm` public transit, `0.71 kg CO2/kWh` India grid) with activity history.
7. **Community Challenges (`CommunityModule`)**: Create or join neighborhood groups, 5 weekly clean-air challenges (Public Transport, Zero-Idling, Indoor Energy, Canopy Protection, Community Cleanup), anonymized leaderboard, achievement badges, and privacy-safe sharing.
8. **Learn Hub (`LearnModule`)**: Interactive educational cards with custom SVG diagrams for the CPCB NAQI scale, `PM2.5` vs `PM10` vs human hair micron scale, winter temperature inversion lid, and indoor-outdoor air dynamics.
9. **AirBuddy AI (`AirBuddyModule`)**: Conversational safety assistant grounded in your saved location, live/demo AQI, weather, and lifestyle profile, with quick question chips and an expandable **Respiratory Emergency Guide (`108 / 112`)**.
10. **Settings & Smart Alerts (`SettingsModule`)**: Demo Mode toggle, live integration status indicator, customizable Smart Alert thresholds, Supabase Sign In/Up/Out, and one-click JSON data export or local data deletion.

---

## 👥 Demo Personas & Simulation Mode

Toggle **Demonstration Mode** in `Settings` (or automatically fall back when offline) to explore realistic winter smog baselines across **Delhi (`110001`)**, **Mumbai (`400053`)**, **Bengaluru (`560066`)**, and **Hyderabad (`500081`)**—always clearly flagged with a **`DEMO DATA`** badge.

Switch instantly between 3 sample profiles in the right AI panel:
1. **Sharma Family (Young Children & Parents)** — Delhi NCR, Metro commute, HEPA purifier, children at home.
2. **Aarav (College Student Commuter)** — Mumbai, 90 min outdoor activity, public transit, no purifier.
3. **Meera (Office Employee - Private Vehicle)** — Bengaluru, private car commute, electric induction kitchen.

---

## 🔌 API Endpoints Reference

| Endpoint | Method | Rate Limit | Caching | Purpose |
| :--- | :---: | :---: | :---: | :--- |
| `/api/health` | `GET` | — | Dynamic | Reports CPCB standard & integration readiness (no secrets leaked) |
| `/api/locations?q=` | `GET` | 40 / min | 1h TTL + `max-age=300` | Resolves Indian 6-digit PINs, cities, Open-Meteo & Nominatim geocodes |
| `/api/air-quality` | `GET` | 60 / min | 5m TTL + `max-age=120` | Computes live CPCB NAQI, 24h forecast & 7-day trend (or `demo=true`) |
| `/api/recommendations` | `POST` | 30 / min | — | Generates Morning/Afternoon/Evening/Nighttime JSON recommendations |
| `/api/routine` | `POST` | 30 / min | — | Generates forecast-synced 7-slot daily routine with habit comparisons |
| `/api/chat` | `POST` | 30 / min | — | Grounded AirBuddy AI conversational responses |

---

## 🗄 Database Schema (Supabase PostgreSQL)

Apply [`supabase/schema.sql`](supabase/schema.sql) in your Supabase SQL Editor to provision all **13 tables** with foreign keys, performance indexes, and Row Level Security:

1. `users`
2. `user_profiles`
3. `saved_locations`
4. `air_quality_records`
5. `daily_recommendations`
6. `daily_routines`
7. `completed_actions`
8. `impact_records`
9. `community_groups`
10. `community_members`
11. `community_challenges`
12. `challenge_participation`
13. `notifications`

---

## 📁 Project Structure

```text
├── next.config.ts                      # Strict CSP & HTTP security headers
├── package.json                        # Scripts: dev, build, start, typecheck, test
├── vitest.config.ts                    # Vitest configuration with @/ alias
├── supabase/
│   └── schema.sql                      # 13-table PostgreSQL + RLS schema
└── src/
    ├── app/
    │   ├── layout.tsx                  # Root metadata & base typography
    │   ├── page.tsx                    # SSR entry fetching initial AQI snapshot
    │   ├── globals.css                 # Tailwind CSS 4 + Leaflet styles
    │   └── api/
    │       ├── air-quality/route.ts    # Live/demo CPCB NAQI + weather endpoint
    │       ├── chat/route.ts           # AirBuddy AI chat endpoint
    │       ├── health/route.ts         # Integration status endpoint
    │       ├── locations/route.ts      # City & Indian PIN search endpoint
    │       ├── recommendations/route.ts# Personalized lifestyle recommendations
    │       └── routine/route.ts        # Forecast-synced daily routine generator
    ├── components/
    │   ├── AirAwareApp.tsx             # 3-col layout, lazy loading, state & nav
    │   ├── AirQualityModule.tsx        # Dashboard, charts, search & comparison
    │   ├── AqiMap.tsx                  # XSS-safe Leaflet + OpenStreetMap view
    │   ├── RightAiPanel.tsx            # 3 personas, 11-field editor, AI insights
    │   ├── RoutineModule.tsx           # Interactive daily planner & habit compare
    │   ├── IndoorAirModule.tsx         # 5-room optimizer & HEPA CADR sizer
    │   ├── SustainableChoicesModule.tsx# Cleaner alternatives catalog
    │   ├── ImpactTrackerModule.tsx     # Transparent CO2 & km-avoided calculator
    │   ├── CommunityModule.tsx         # Neighborhood groups, challenges & badges
    │   ├── LearnModule.tsx             # Educational cards & SVG science diagrams
    │   ├── AirBuddyModule.tsx          # Conversational AI + emergency guide
    │   └── SettingsModule.tsx          # Alerts, Demo Mode, Supabase Auth & export
    ├── lib/
    │   ├── ai-engine.ts                # Gemini AI + rule-based fallback engine
    │   ├── cpcb-aqi.ts                 # Official India CPCB NAQI calculator
    │   ├── demo-data.ts                # Indian cities, PINs, personas & guides
    │   ├── environmental-service.ts    # Open-Meteo integration, TTL cache & alerts
    │   ├── impact-calculator.ts        # Mobility & electricity CO2 math
    │   ├── rate-limit.ts               # Sliding-window rate limiter
    │   ├── sanitize.ts                 # HTML escaping & prompt sanitization
    │   ├── supabase.ts                 # Browser/server Supabase client helpers
    │   ├── ttl-cache.ts                # Bounded TTL cache utility
    │   ├── validation.ts               # Bounded Zod schemas
    │   └── __tests__/                  # 17 automated Vitest unit & API tests
    └── types/
        └── airaware.ts                 # Core TypeScript domain definitions
```

---

## 🚀 Local Setup & Configuration

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

| Variable | Required? | Purpose |
| :--- | :---: | :--- |
| `GEMINI_API_KEY` | Optional | Enables Google Gemini AI for recommendations, routines, and AirBuddy (server-side only). Uses deterministic safety engine if omitted. |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-2.5-flash`. |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional | Enables Supabase Authentication & cloud database sync. Uses browser `localStorage` if omitted. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional | Public Supabase anon key for client authentication. |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional | Server-side Supabase key (never expose to browser). |
| `DATA_GOV_IN_API_KEY` | Optional | Optional CPCB monitoring feed integration key. |

### 3. Verify & Run
```bash
npm run typecheck   # Strict TypeScript verification
npm test            # Run all 17 Vitest tests
npm run build       # Build optimized production bundle
npm run dev         # Start development server at http://localhost:3000
```

---

## ☁️ Deployment (Vercel + Supabase)

1. Push your repository to GitHub.
2. Execute [`supabase/schema.sql`](supabase/schema.sql) in your Supabase project's SQL Editor.
3. Import the repository in **Vercel** and configure environment variables (`GEMINI_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
4. Deploy—Next.js Route Handlers execute securely server-side with HTTP security headers enabled by default.

---

## 🩺 Scientific & Safety Guardrails

- **No Mixed AQI Scales**: Always displays **India CPCB NAQI (0–500)** explicitly.
- **No Unverified Live Claims**: Live API failures or Demo Mode triggers display an unmistakable **`DEMO DATA`** badge.
- **Evidence-Based Indoor Guidance**: Explicitly clarifies that ordinary houseplants do **not** meaningfully remove dangerous PM2.5 particulate levels—prioritizing True HEPA H13 filtration, exhaust ventilation, and smoke elimination.
- **CO2 vs. Local PM2.5 Clarity**: Clearly explains that personal CO2 savings mitigate global climate emissions and do not immediately reduce neighborhood PM2.5 exposure without collective action.
- **Medical Boundaries**: Provides preventive environmental safety guidance, avoids medical diagnosis, and surfaces India emergency numbers (`108 / 112`) for severe respiratory distress.
#   A i r A w a r e - A I  
 