# 🌿 AirAware AI — Intelligent Companion for Cleaner Air & Healthier Living

> **PromptWars Virtual — [Challenge 6] Urban Air Quality & Winter Smog Assistant**  
> *Empowering families, students, commuters, and local neighborhoods to navigate severe winter smog and urban air pollution through India CPCB NAQI telemetry, GenAI daily routines, indoor air optimization, and transparent respiratory & carbon impact tracking.*

🌐 **Live Deployment (GitHub Pages):** [https://captainchakri141.github.io/AirAware-AI/](https://captainchakri141.github.io/AirAware-AI/)  
📦 **GitHub Repository:** [https://github.com/CaptainChakri141/AirAware-AI](https://github.com/CaptainChakri141/AirAware-AI)

---

## 🏆 Executive Summary & Evaluation Audit Matrix

**AirAware AI** converts real-time multi-pollutant air quality (`PM2.5`, `PM10`, `NO2`, `SO2`, `CO`, `O3`) and weather dispersion telemetry into safe, personalized everyday actions. Built strictly around **India's CPCB National Air Quality Index (NAQI 0–500)**, it combines Open-Meteo environmental feeds, an **11-attribute household lifestyle profile**, **Google Gemini AI** orchestration (with a deterministic client-safe environmental fallback), room-by-room **HEPA CADR & DIY Corsi-Rosenthal** sizing, an **EPA-referenced Daily $\text{PM}_{2.5}$ Exposure Estimator**, transparent $\text{CO}_2$ impact accounting, privacy-safe community challenges, and the **AirBuddy AI** conversational assistant.

| Evaluation Parameter | Implementation Highlights | Verification & Audit Docs |
| :--- | :--- | :--- |
| **1. Code Quality** | Strict TypeScript (`strict`, `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`), ESLint 9 + React Compiler + `jsx-a11y` (0 errors, 0 warnings), pure math modules, `ErrorBoundary` fault isolation, server/client boundary split, `.editorconfig`. | [`CODE_QUALITY.md`](CODE_QUALITY.md), [`eslint.config.mjs`](eslint.config.mjs), [`tsconfig.json`](tsconfig.json), [`src/components/ErrorBoundary.tsx`](src/components/ErrorBoundary.tsx) |
| **2. Security** | HTTP security headers (`CSP`, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`), HTML-escaped Leaflet popups, prompt-sanitized Gemini `systemInstruction`, `64 KB` payload guard (`413`), sliding-window IP rate limiter (`429`), CWE-209 safe errors, 13-table PostgreSQL RLS. | [`SECURITY.md`](SECURITY.md), [`next.config.ts`](next.config.ts), [`src/lib/sanitize.ts`](src/lib/sanitize.ts), [`supabase/schema.sql`](supabase/schema.sql) |
| **3. Efficiency** | Bounded in-memory `TtlCache` (5m AQI / 1h geocoding) + HTTP `Cache-Control`, `AbortController` request cancellation, parallel `Promise.all` fetches, `next/dynamic` lazy loading reducing initial `/` First Load JS from **319 kB → 239 kB** (-25%). | [`EFFICIENCY.md`](EFFICIENCY.md), [`src/lib/ttl-cache.ts`](src/lib/ttl-cache.ts), [`src/components/AirAwareApp.tsx`](src/components/AirAwareApp.tsx) |
| **4. Testing** | **31 automated Vitest tests** across 5 suites (CPCB math, exposure/impact engines, security/cache, API routes including `400`/`413`/`429`, rule engine, and SSR UI/a11y rendering) + `tsc --noEmit` + dual builds. | [`TESTING.md`](TESTING.md), [`src/lib/__tests__/`](src/lib/__tests__/) |
| **5. Accessibility (a11y)** | WCAG 2.1 AA compliance: `"Skip to main content"` anchor, semantic `<main>`/`<nav>`/`<aside>`, `.sr-only` twin data tables on charts, `aria-current="page"`, `role="dialog"` + `Escape`, `role="progressbar"`, `role="checkbox"`, `role="log"`, non-color CPCB indicators. | [`ACCESSIBILITY.md`](ACCESSIBILITY.md), [`src/components/AirQualityModule.tsx`](src/components/AirQualityModule.tsx) |
| **6. Problem Statement Alignment** | All 10 required modules: India CPCB NAQI (0–500), 11-field profile + 3 Indian personas, 7-slot routine + habit comparison, 5-room optimizer + CADR/DIY Corsi-Rosenthal + EPA $\text{PM}_{2.5}$ dose estimator, 6 smart alerts, AirBuddy (`108/112` emergency), explicit `DEMO DATA` badges. | [`PROBLEM_ALIGNMENT.md`](PROBLEM_ALIGNMENT.md), [`src/lib/cpcb-aqi.ts`](src/lib/cpcb-aqi.ts), [`src/lib/exposure-calculator.ts`](src/lib/exposure-calculator.ts) |

---

## 🏗️ System Architecture & Dataflow

```text
┌────────────────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER (Browser UI)                          │
│                                                                            │
│   ┌────────────────────────────────────────────────────────────────────┐   │
│   │  AirAwareApp (Next.js 15 + React 19 + Strict TypeScript)           │   │
│   │  • 3-Col Desktop / Responsive Mobile Nav  • ErrorBoundary Guard    │   │
│   └────────────────────────────────────────────────────────────────────┘   │
│                  │                                    │                    │
│                  ▼                                    ▼                    │
│   ┌──────────────────────────────┐     ┌──────────────────────────────┐    │
│   │  client-api.ts Dual Adapter  │     │  Pure Client Compute Engines │    │
│   │  • AbortController Cancels   │────►│  • cpcb-aqi.ts (0-500 NAQI)  │    │
│   │  • Server API / Static Pages │     │  • exposure-calculator.ts    │    │
│   └──────────────────────────────┘     │  • impact-calculator.ts      │    │
│                  │                     │  • rule-engine.ts            │    │
│                  ▼                     └──────────────────────────────┘    │
│   ┌──────────────────────────────┐                                         │
│   │  Accessible Presentation     │  • Recharts + .sr-only Twin Tables      │
│   │  (Lazy-Loaded via dynamic)   │  • XSS-Safe Leaflet Map + SVG Diagrams  │
│   └──────────────────────────────┘                                         │
└────────────────────────────────────────────────────────────────────────────┘
                   │                                     │
       (HTTPS REST Endpoints)                   (Auth & Persistence)
                   │                                     │
                   ▼                                     ▼
┌────────────────────────────────────────┐  ┌────────────────────────────────┐
│   NEXT.JS API SECURITY PIPELINE        │  │  SUPABASE POSTGRESQL + RLS     │
│   • CSP, X-Frame-Options: DENY         │  │  • 13 Relational Tables        │
│   • 64 KB Body Limit (HTTP 413)        │  │  • Owner-Scoped Policies       │
│   • Sliding-Window Rate Limit (429)    │  │  • Anonymized Community Stats  │
│   • Bounded Zod Schema Validation      │  │  • Browser localStorage Backup │
│   • TtlCache (5m AQI / 1h Geocoding)   │  └────────────────────────────────┘
│   • Server-Only Google Gemini AI       │
│   • Open-Meteo Live / DEMO DATA        │
└────────────────────────────────────────┘
```

---

## 🔬 Detailed Parameter Audit

### 1. Code Quality & Architecture
- **Strict TypeScript Compiler ([`tsconfig.json`](tsconfig.json))**: Enforces `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `noImplicitReturns: true`, and `noFallthroughCasesInSwitch: true`, with zero `any` types across components, services, and Zod validation schemas.
- **Modular Separation**: Mathematical models (`cpcb-aqi.ts`, `impact-calculator.ts`, `exposure-calculator.ts`), environmental feeds (`environmental-service.ts`), server AI orchestration (`ai-engine.ts`), client fallback (`rule-engine.ts`), and UI views (`src/components/*`) are cleanly decoupled.
- **Fault Isolation ([`src/components/ErrorBoundary.tsx`](src/components/ErrorBoundary.tsx))**: Wraps `<main>` views and Leaflet maps so third-party widget errors recover via a retry button without breaking navigation.

### 2. Security & Defensive Architecture
- **HTTP Security Headers ([`next.config.ts`](next.config.ts))**: Strict `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(self)`, and `poweredByHeader: false`.
- **DOM XSS & Prompt Injection Prevention**: `escapeHtml()` sanitizes all dynamic names/categories in Leaflet popups ([`src/components/AqiMap.tsx`](src/components/AqiMap.tsx)); `sanitizePromptField()` + Gemini `systemInstruction` isolate untrusted user inputs ([`src/lib/ai-engine.ts`](src/lib/ai-engine.ts)).
- **Payload, Rate & Error Guards**: `parseJsonWithSizeLimit()` caps POST bodies at `64 KB` (`413`), `checkRateLimit()` enforces per-IP sliding windows (`429` + `Retry-After`), and catch blocks return CWE-209-safe generic messages.
- **Zero-Trust Key Custody & RLS**: `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` never enter browser bundles; [`supabase/schema.sql`](supabase/schema.sql) enforces Row Level Security across all 13 tables.

### 3. Efficiency & Performance
- **In-Memory TTL Deduplication ([`src/lib/ttl-cache.ts`](src/lib/ttl-cache.ts))**: Caches live Open-Meteo AQI/weather snapshots for **5 minutes** and city/PIN geocodes for **1 hour**, paired with HTTP `Cache-Control` headers.
- **Lazy Code Splitting**: `AqiMap` and 8 secondary modules load via `next/dynamic`, cutting initial `/` route First Load JS from **319 kB → 239 kB** (**25% reduction**).
- **Concurrency Hygiene**: Uses `AbortController` to cancel stale AI/routine requests and runs independent data calls via `Promise.all`.

### 4. Automated Test Results Scorecard

Verified via `npm test` (`vitest run`) across **5 suites / 31 passing tests**:

| Test Suite | Purpose | Tests | Status |
| :--- | :--- | :---: | :---: |
| [`cpcb-aqi.test.ts`](src/lib/__tests__/cpcb-aqi.test.ts) | 6-pollutant CPCB sub-indices, wind/inversion, CO2 & EPA PM2.5 exposure math, alerts | 10 | ✅ 10 / 10 Passed |
| [`security-and-cache.test.ts`](src/lib/__tests__/security-and-cache.test.ts) | `escapeHtml` XSS defense, prompt sanitizer, sliding-window rate limits, TTL eviction | 5 | ✅ 5 / 5 Passed |
| [`api-routes.test.ts`](src/lib/__tests__/api-routes.test.ts) | Live Route Handlers (`/api/*`), `400` Zod validation, `413` size cap, `429` rate limits | 6 | ✅ 6 / 6 Passed |
| [`rule-engine.test.ts`](src/lib/__tests__/rule-engine.test.ts) | Persona adaptation, habit comparisons, AirBuddy `108/112` emergency & PM2.5 Q&A | 4 | ✅ 4 / 4 Passed |
| [`accessibility-and-ui.test.tsx`](src/lib/__tests__/accessibility-and-ui.test.tsx) | Skip link, `<main>`, `.sr-only` chart twin tables, `role="progressbar/checkbox/log"`, `ErrorBoundary` | 6 | ✅ 6 / 6 Passed |
| **TOTAL** | **Full Automated Verification Suite** | **31** | **✅ 31 / 31 (100% Passing)** |

### 5. Accessibility (WCAG 2.1 AA)
- **Twin Representation Rule**: Every Recharts visualization (`Next 24-Hour CPCB AQI Forecast` and `7-Day Pollution Trend`) includes an adjacent `.sr-only` HTML `<table>` (`<caption>`, `<th scope="col">`) for screen readers.
- **Landmarks, Keyboard & ARIA**: `"Skip to main content"` link, `aria-current="page"`, `role="dialog"` + `Escape` dismissal on modals/drawers, semantic `<button>` city comparisons (`aria-pressed`), `role="progressbar"`, `role="checkbox"`, `role="log"` + `aria-live="polite"`, and non-color-dependent CPCB badges.

### 6. Problem Statement Alignment & Environmental Science
- **India CPCB NAQI (0–500) Standard**: Computes official categories (`Good`, `Satisfactory`, `Moderate`, `Poor`, `Very Poor`, `Severe`) exclusively from raw pollutant measurements.
- **Winter Smog & Inversion Awareness**: Models calm-wind humidity trapping (`computeInversionRisk`), 24h forecast windows, and **6 Smart Alert triggers** (`severe_aqi`, `rapid_spike`, `poor_forecast`, `unsafe_exercise`, `ventilation_change`, `inversion_weather`).
- **Equitable Indoor Air & Personal Exposure**: Covers 5 rooms, 4.5 ACH HEPA CADR sizing, low-cost **DIY Corsi-Rosenthal Box** guidance, an **EPA Daily PM2.5 Exposure Estimator**, and explicit myth-busting on why ordinary houseplants do not clear dangerous particulate spikes.

---

## 📐 Scientific & Mathematical Models

### 1. India CPCB NAQI Piecewise Linear Interpolation ([`src/lib/cpcb-aqi.ts`](src/lib/cpcb-aqi.ts))
$$I_p = \frac{I_{\text{HI}} - I_{\text{LO}}}{BP_{\text{HI}} - BP_{\text{LO}}} \cdot (C_p - BP_{\text{LO}}) + I_{\text{LO}}, \qquad \text{CPCB NAQI} = \min\left(500,\ \max_{p \in P}\ \text{round}(I_p)\right)$$

### 2. Daily Inhaled $\text{PM}_{2.5}$ Exposure Dose ([`src/lib/exposure-calculator.ts`](src/lib/exposure-calculator.ts))
Following reference indoor/outdoor ventilation rates ($V_{E,\text{indoor}} = 0.48\ \text{m}^3/\text{h}$, $V_{E,\text{outdoor}} = 1.08\ \text{m}^3/\text{h}$):

$$D_{\text{inhaled}} = C_{\text{indoor}} \cdot V_{E,\text{indoor}} \cdot t_{\text{indoor}} + C_{\text{ambient}} \cdot \tau_{\text{mask}} \cdot V_{E,\text{outdoor}} \cdot t_{\text{outdoor}}$$

### 3. Severe-Smog HEPA CADR Sizing ([`src/components/IndoorAirModule.tsx`](src/components/IndoorAirModule.tsx))
$$\text{CADR}_{\text{rec}}\ (\text{m}^3/\text{h}) = \text{round}\left(A_{\text{sq ft}} \times H_{\text{ft}} \times 0.0283168 \times 4.5\right)$$

### 4. Mobility & India Grid Carbon Abatement ([`src/lib/impact-calculator.ts`](src/lib/impact-calculator.ts))
$$\Delta \text{CO}_{2,\text{trip}} = d_{\text{km}} \times \left(EF_{\text{baseline}} - EF_{\text{replacement}}\right), \qquad \Delta \text{CO}_{2,\text{energy}} = E_{\text{kWh}} \times 0.71\ \text{kg/kWh}$$

---

## 🛠️ Project Directory Structure

```text
AirAware-AI/
├── .github/workflows/deploy-pages.yml  # Automated GitHub Pages CI/CD
├── .editorconfig                       # Consistent UTF-8 / LF / 2-space formatting
├── eslint.config.mjs                   # ESLint 9 flat config (Next, TS, jsx-a11y, React 19)
├── CODE_QUALITY.md                     # Architecture & strict typing audit
├── SECURITY.md                         # Security headers, XSS, rate-limit & RLS audit
├── EFFICIENCY.md                       # Caching, code splitting & concurrency audit
├── TESTING.md                          # 5-suite Vitest coverage breakdown
├── ACCESSIBILITY.md                    # WCAG 2.1 AA semantics & twin tables audit
├── PROBLEM_ALIGNMENT.md                # Full requirement traceability matrix
├── LICENSE                             # MIT License
├── next.config.ts                      # Dual-mode (Security Headers / Static Export)
├── tsconfig.json                       # Strict TypeScript compiler configuration
├── vitest.config.ts                    # Vitest configuration with JSX & @/ alias
├── supabase/schema.sql                 # 13 PostgreSQL tables, indexes & RLS policies
└── src/
    ├── app/
    │   ├── layout.tsx, page.tsx, globals.css
    │   └── api/                        # air-quality, locations, recommendations, routine, chat, health
    ├── components/
    │   ├── AirAwareApp.tsx, AirQualityModule.tsx, AqiMap.tsx, ErrorBoundary.tsx
    │   ├── RightAiPanel.tsx, RoutineModule.tsx, IndoorAirModule.tsx
    │   ├── SustainableChoicesModule.tsx, ImpactTrackerModule.tsx
    │   └── CommunityModule.tsx, LearnModule.tsx, AirBuddyModule.tsx, SettingsModule.tsx
    ├── lib/
    │   ├── cpcb-aqi.ts, exposure-calculator.ts, impact-calculator.ts
    │   ├── environmental-service.ts, ai-engine.ts, rule-engine.ts, client-api.ts
    │   ├── rate-limit.ts, request-guard.ts, sanitize.ts, ttl-cache.ts, validation.ts
    │   ├── demo-data.ts, supabase.ts
    │   └── __tests__/                  # 5 automated Vitest suites (31 tests)
    └── types/airaware.ts               # Strict domain contracts
```

---

## 🚀 Quickstart, Verification & Deployment

```bash
# 1. Install dependencies
npm install

# 2. Optional environment configuration (.env.local)
cp .env.example .env.local

# 3. Verify lint, strict types, automated tests & production build
npm run lint
npm run typecheck
npm test
npm run build

# 4. Run locally
npm run dev    # http://localhost:3000
```

- **GitHub Pages (Static Live Deployment):** Automated on push to `main` via [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml).
- **Full-Stack (Vercel + Supabase):** Apply [`supabase/schema.sql`](supabase/schema.sql) in Supabase and deploy to Vercel with `GEMINI_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.

---

## 📜 Ethical Considerations & Disclaimers

1. **Medical Advisory Boundary:** AirAware AI provides preventive environmental exposure guidance based on India CPCB NAQI and EPA exposure concepts; it does not replace clinical diagnosis or medical care. For respiratory emergencies, call **108 / 112**.
2. **Equitable Clean Air Access:** Indoor recommendations pair commercial HEPA CADR sizing with low-cost **DIY Corsi-Rosenthal** and zero-cost source-control steps.
3. **Data Honesty:** Simulated baselines are unmistakably badged **`DEMO DATA`**, and climate $\text{CO}_2$ savings are explicitly distinguished from immediate local $\text{PM}_{2.5}$ exposure.
