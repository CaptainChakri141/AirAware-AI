# 🌿 AirAware AI: Intelligent Companion for Cleaner Air & Healthier Living

> **PromptWars Virtual — [Challenge 6] Urban Air Quality & Winter Smog Assistant**  
> *A production-grade, scientifically grounded, accessible, and secure GenAI web platform empowering Indian families, students, commuters, and neighborhoods to navigate severe winter smog and urban air pollution.*

🌐 **Live Deployment (GitHub Pages):** [https://captainchakri141.github.io/AirAware-AI/](https://captainchakri141.github.io/AirAware-AI/)  
📦 **GitHub Repository:** [https://github.com/CaptainChakri141/AirAware-AI](https://github.com/CaptainChakri141/AirAware-AI)

---

## 🏆 Executive Summary & Engineering Audit Matrix

**AirAware AI** transforms live environmental telemetry and weather dispersion patterns into practical, personalized daily decisions. Built on **India's official CPCB National Air Quality Index (NAQI 0–500)** standard, it pairs Open-Meteo pollutant and meteorological feeds with an **11-attribute household lifestyle profile**, **Google Gemini AI** orchestration (with a deterministic client-safe environmental safety engine fallback), room-by-room **Indoor Air Quality (IAQ)** optimization, transparent **$\text{CO}_2$ vs. $\text{PM}_{2.5}$** impact math, privacy-safe community challenges, and the **AirBuddy AI** conversational assistant.

### 📊 Parameter Audit & Compliance Scorecard

| Evaluation Parameter | Implementation Highlights | Primary Verification Files |
| :--- | :--- | :--- |
| **1. Code Quality** | Strict TypeScript (`strict: true`, zero `any` types), decoupled pure domain math engines, server/client AI boundary isolation, bounded Zod runtime validation, `AbortController` race-condition protection. | [`src/lib/cpcb-aqi.ts`](src/lib/cpcb-aqi.ts), [`src/lib/ai-engine.ts`](src/lib/ai-engine.ts), [`src/lib/validation.ts`](src/lib/validation.ts), [`src/types/airaware.ts`](src/types/airaware.ts) |
| **2. Security** | HTTP security headers (`CSP`, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`), HTML-escaped Leaflet popups (`escapeHtml`), prompt-sanitized Gemini `systemInstruction` isolation, sliding-window IP rate limiter (`429`), 13-table PostgreSQL RLS. | [`next.config.ts`](next.config.ts), [`src/lib/sanitize.ts`](src/lib/sanitize.ts), [`src/lib/rate-limit.ts`](src/lib/rate-limit.ts), [`supabase/schema.sql`](supabase/schema.sql) |
| **3. Efficiency** | Dual TTL in-memory cache (5m AQI / 1h geocoding) + HTTP `Cache-Control`, parallel `Promise.all` fetches, `next/dynamic` code-splitting cutting initial `/` First Load JS from **319 kB → 239 kB** (-25%). | [`src/lib/ttl-cache.ts`](src/lib/ttl-cache.ts), [`src/lib/environmental-service.ts`](src/lib/environmental-service.ts), [`src/components/AirAwareApp.tsx`](src/components/AirAwareApp.tsx) |
| **4. Testing** | **17 automated Vitest tests** across 3 suites (unit, security/cache, API routes) + `tsc --noEmit` (0 errors) + dual production builds (`next build` and `GITHUB_PAGES=true` static export). | [`src/lib/__tests__/cpcb-aqi.test.ts`](src/lib/__tests__/cpcb-aqi.test.ts), [`src/lib/__tests__/security-and-cache.test.ts`](src/lib/__tests__/security-and-cache.test.ts), [`src/lib/__tests__/api-routes.test.ts`](src/lib/__tests__/api-routes.test.ts) |
| **5. Accessibility (a11y)** | WCAG 2.1 AA compliance: skip-to-content link, non-color-dependent CPCB badges, `aria-current="page"`, `aria-live="polite"`, `role="dialog"` + `Escape` modal handling, `role="progressbar"`, `role="checkbox"`, semantic `<button>` comparisons. | [`src/components/AirAwareApp.tsx`](src/components/AirAwareApp.tsx), [`src/components/AirQualityModule.tsx`](src/components/AirQualityModule.tsx), [`src/components/RightAiPanel.tsx`](src/components/RightAiPanel.tsx) |
| **6. Problem Statement Alignment** | Full 10-module platform: India CPCB NAQI (0–500), 11-field profile + 3 Indian personas, 7-slot daily routine + habit comparison, 5-room HEPA CADR sizer, 6 smart alerts, AirBuddy (`108/112` emergency steps), and explicit `DEMO DATA` transparency. | [`src/lib/demo-data.ts`](src/lib/demo-data.ts), [`src/components/IndoorAirModule.tsx`](src/components/IndoorAirModule.tsx), [`src/components/RoutineModule.tsx`](src/components/RoutineModule.tsx) |

---

## 🏗️ System Architecture & Dataflow

```mermaid
flowchart TD
    User([User Browser: Desktop 3-Col / Mobile Nav]) --> App[AirAwareApp Orchestrator]
    App --> Adapter{client-api.ts Adapter}

    subgraph Security & Guardrails Layer
        Adapter -->|Server Mode| RateCheck[Sliding-Window Rate Limiter]
        RateCheck -->|Limit Exceeded| Reject[HTTP 429 + Retry-After]
        RateCheck -->|Allowed| ZodVal[Strict Bounded Zod Validation]
        ZodVal --> Sanitize[sanitizePromptField & escapeHtml]
    end

    subgraph Environmental & Atmospheric Engine
        Sanitize --> CacheCheck{TtlCache Hit?}
        CacheCheck -->|Yes: 5m AQI / 1h Geo| CpcbCalc[CPCB NAQI & Inversion Model]
        CacheCheck -->|No| OpenMeteo[Open-Meteo Air Quality, Weather & Geocoding]
        OpenMeteo -->|Live Data| CpcbCalc
        OpenMeteo -->|Offline / Demo Toggle| DemoFallback[Clearly Badged DEMO DATA]
        DemoFallback --> CpcbCalc
    end

    subgraph AI & Planning Core
        CpcbCalc --> AlertDerive[6-Type Smart Alert Engine]
        CpcbCalc --> EngineChoice{GEMINI_API_KEY Set?}
        EngineChoice -->|Yes: Server Only| Gemini[Google Gemini AI + systemInstruction]
        EngineChoice -->|No / Static Pages| RuleEngine[Deterministic rule-engine.ts]
        Gemini --> ImpactMath[impact-calculator.ts]
        RuleEngine --> ImpactMath
    end

    subgraph Accessible Lazy-Loaded UI
        ImpactMath --> Dashboard[Overview, Charts & XSS-Safe Leaflet Map]
        ImpactMath --> Routine[7-Slot Routine & Habit Compare]
        ImpactMath --> Indoor[5-Room Optimizer & HEPA CADR Sizer]
        ImpactMath --> Community[Privacy-Safe Challenges, Impact & AirBuddy]
    end

    App <-->|Optional Auth + RLS| Supabase[(Supabase PostgreSQL: 13 Tables)]
    App <-->|Zero-Config Fallback| LocalStore[(Browser localStorage)]
```

---

## 🔬 Detailed Parameter Audit

### 1. Code Quality (Clean Architecture, Strict Typing & Zero Bloat)
- **Decoupled Domain Modules**: Atmospheric math ([`src/lib/cpcb-aqi.ts`](src/lib/cpcb-aqi.ts)), emissions accounting ([`src/lib/impact-calculator.ts`](src/lib/impact-calculator.ts)), environmental fetching/caching ([`src/lib/environmental-service.ts`](src/lib/environmental-service.ts)), AI orchestration ([`src/lib/ai-engine.ts`](src/lib/ai-engine.ts)), and UI components ([`src/components/`](src/components/)) each maintain a single clear responsibility.
- **Strict TypeScript Configuration**: [`tsconfig.json`](tsconfig.json) enforces `"strict": true` with typed contracts in [`src/types/airaware.ts`](src/types/airaware.ts) and zero `any` types in application code or Zod schemas.
- **Runtime Schema Enforcement**: [`src/lib/validation.ts`](src/lib/validation.ts) replaces loose arrays with bounded `HourlyForecastPointSchema`, `DailyTrendPointSchema`, `LifestyleProfileSchema`, `SnapshotPayloadSchema`, and `LocationSearchQuerySchema`.
- **Server/Client Isolation**: `@google/genai` and `GEMINI_API_KEY` are strictly confined to server-only [`src/lib/ai-engine.ts`](src/lib/ai-engine.ts); [`src/lib/rule-engine.ts`](src/lib/rule-engine.ts) and [`src/lib/client-api.ts`](src/lib/client-api.ts) enable seamless dual-mode operation on static GitHub Pages without exposing secrets.

### 2. Security (Defense-in-Depth & Privacy)
- **Strict HTTP Security Headers ([`next.config.ts`](next.config.ts))**: Configures `Content-Security-Policy` (restricting script, style, image, OpenStreetMap tile, Open-Meteo, Nominatim, and Supabase origins, plus `frame-ancestors 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(self)`, and `poweredByHeader: false`.
- **DOM XSS Prevention ([`src/components/AqiMap.tsx`](src/components/AqiMap.tsx))**: All dynamic location names and CPCB categories passed into Leaflet marker popups are sanitized through `escapeHtml()` in [`src/lib/sanitize.ts`](src/lib/sanitize.ts).
- **Prompt Injection Defense ([`src/lib/ai-engine.ts`](src/lib/ai-engine.ts))**: User-controlled profile names, occupations, chat messages, and history are cleaned via `sanitizePromptField()` and separated from non-overridable rules using Gemini's `systemInstruction` parameter.
- **Sliding-Window Rate Limiting ([`src/lib/rate-limit.ts`](src/lib/rate-limit.ts))**: Protects `/api/air-quality` (`60/min`), `/api/locations` (`40/min`), `/api/recommendations` (`30/min`), `/api/routine` (`30/min`), and `/api/chat` (`30/min`), returning HTTP `429` with `Retry-After` headers.
- **Database Row Level Security ([`supabase/schema.sql`](supabase/schema.sql))**: Enforces owner-scoped RLS (`auth.uid() = user_id`) across private tables; community leaderboards expose anonymized aliases only; GPS permission is requested solely on explicit user click.

### 3. Efficiency & Performance
- **In-Memory TTL Caching ([`src/lib/ttl-cache.ts`](src/lib/ttl-cache.ts))**: Deduplicates Open-Meteo AQI/weather queries for **5 minutes** (keyed by rounded `lat,lon`) and geocoding queries for **1 hour**, paired with HTTP `Cache-Control` `stale-while-revalidate` headers.
- **Code Splitting & Bundle Optimization**: `AqiMap` and 8 secondary dashboard tabs load lazily via `next/dynamic`, reducing initial `/` route First Load JS from **319 kB → 239 kB** in standard server builds (**248 kB** in static export).
- **Request Deduplication & Cancellation**: [`src/components/AirAwareApp.tsx`](src/components/AirAwareApp.tsx) skips redundant initial mount fetches when already hydrated, runs recommendations + routines in parallel (`Promise.all`), and cancels stale in-flight requests via `AbortController`.

### 4. Comprehensive Testing Suite
The project includes **17 automated Vitest tests** across 3 suites covering CPCB math, impact formulas, security sanitization, rate limiting, TTL cache eviction, and Next.js API route handlers:

```bash
✓ src/lib/__tests__/security-and-cache.test.ts (5 tests)
✓ src/lib/__tests__/cpcb-aqi.test.ts (7 tests)
✓ src/lib/__tests__/api-routes.test.ts (5 tests)

Test Files  3 passed (3)
     Tests  17 passed (17)
```

Verify type safety, tests, and builds at any time:
```bash
npm run typecheck   # 0 TypeScript errors
npm test            # 17/17 Vitest tests passing
npm run build       # Verified production build
```

### 5. Accessibility (WCAG 2.1 AA Compliance)
- **Keyboard Navigation & Landmarks**: Includes a `"Skip to main content"` link targeting `<main id="main-content" tabIndex={-1}>`, `aria-current="page"` on active sidebar/mobile nav items, and `focus-visible:ring-2` outlines on interactive controls and map regions.
- **Semantic Interactive Controls**: City comparison cards use native `<button type="button" aria-pressed={...}>` elements rather than clickable `<div>` tags; routine steps expose `role="checkbox"` (`aria-checked`) and `role="progressbar"` (`aria-valuenow/min/max`).
- **Dialogs & Live Regions**: The 11-field Lifestyle Profile modal and mobile drawers use `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, and `Escape` key dismissal; live AQI cards, smart alerts, and AirBuddy's `role="log"` feed announce updates with `aria-live="polite"`.
- **Non-Color-Only Encoding & Contrast**: Every CPCB AQI tier pairs distinct colors with explicit category text labels (`Good` to `Severe`), numeric readouts, and Lucide icons, using high-contrast `text-slate-700`/`text-slate-900` typography.

### 6. Problem Statement Alignment & Environmental Science
- **Strict India CPCB NAQI (0–500) Standard**: Never mixes US EPA AQI numbers with CPCB categories; computes sub-indices from raw `PM2.5`, `PM10`, `NO2`, `SO2`, `CO`, and `O3` concentrations and surfaces the prominent pollutant.
- **Winter Inversion & Diurnal Smog Context**: `computeInversionRisk()` flags `Low`, `Moderate`, or `High` atmospheric trapping when wind speed drops below `6 km/h` alongside high humidity or cool surface temperatures, informing 24-hour forecast timing and **6 Smart Alert triggers** (`severe_aqi`, `rapid_spike`, `poor_forecast`, `unsafe_exercise`, `ventilation_change`, `inversion_weather`).
- **11-Attribute Lifestyle Personalization + 3 Personas**: Collects Location, Age Group, Occupation, Commute Method, Outdoor Duration, Household Size, Children/Elderly Presence, Work Preference, Air Purifier Availability, Cooking Fuel/Ventilation, and Sustainability Goal, with one-click switching across 3 Indian personas (Delhi family, Mumbai college commuter, Bengaluru private-car employee).
- **Evidence-Based Indoor Air & Myth-Busting**: Room-specific optimizer (`Bedroom`, `Living Room`, `Kitchen`, `Children's Room`, `Office & Study Room`) explicitly notes that ordinary houseplants **cannot meaningfully remove dangerous PM2.5**, prioritizing True HEPA H13 filtration, ducted kitchen exhausts, and zero indoor incense/smoking.
- **Honesty & Medical Boundaries**: Flags simulated baselines unmistakably as `DEMO DATA`, distinguishes global $\text{CO}_2$ abatement from local $\text{PM}_{2.5}$ exposure, avoids medical diagnoses, and provides India emergency helpline steps (`108 / 112`) inside AirBuddy.

---

## 📐 Scientific & Mathematical Models

### 1. India CPCB NAQI Piecewise Linear Interpolation ([`src/lib/cpcb-aqi.ts`](src/lib/cpcb-aqi.ts))
For each pollutant concentration $C_p$ (`PM2.5`, `PM10`, `NO2`, `SO2`, `O3` in $\mu\text{g/m}^3$; `CO` converted to $\text{mg/m}^3$):

$$I_p = \frac{I_{\text{HI}} - I_{\text{LO}}}{BP_{\text{HI}} - BP_{\text{LO}}} \cdot (C_p - BP_{\text{LO}}) + I_{\text{LO}}$$

$$\text{CPCB NAQI} = \min\left(500,\ \max_{p \in P} \text{round}(I_p)\right)$$

### 2. Severe-Smog HEPA CADR Sizing ([`src/components/IndoorAirModule.tsx`](src/components/IndoorAirModule.tsx))
Targeting **4.5 Air Changes per Hour (ACH)** for effective indoor particulate clearance during Poor–Severe smog:

$$\text{CADR}_{\text{rec}}\ (\text{m}^3/\text{h}) = \text{round}\left(A_{\text{sq ft}} \times H_{\text{ft}} \times 0.0283168 \times 4.5\right)$$

### 3. Mobility & Grid Carbon Abatement ([`src/lib/impact-calculator.ts`](src/lib/impact-calculator.ts))
Transparent trip and electricity abatement formulas using India CEA grid (`0.71 kg CO2/kWh`) and transport emission factors:

$$\Delta \text{CO}_{2,\text{trip}} = d_{\text{km}} \times \left(EF_{\text{baseline}} - EF_{\text{replacement}}\right), \qquad \Delta \text{CO}_{2,\text{energy}} = E_{\text{kWh}} \times 0.71$$

*(Note: Impact Tracker explicitly explains that reducing $\text{CO}_2$ lowers climate emissions and does not immediately lower local neighborhood $\text{PM}_{2.5}$ without collective scale.)*

---

## 🛠️ Project Structure

```text
AirAware-AI/
├── .github/workflows/
│   └── deploy-pages.yml                # Automated GitHub Pages CI/CD pipeline
├── public/
│   └── .nojekyll                       # Ensures _next/static assets serve on GitHub Pages
├── supabase/
│   └── schema.sql                      # 13 PostgreSQL tables, indexes & RLS policies
├── next.config.ts                      # Dual-mode config (Security Headers / Static Export)
├── tsconfig.json                       # Strict TypeScript compiler configuration
├── vitest.config.ts                    # Vitest configuration with @/ path alias
├── .env.example                        # Server/client environment variable template
└── src/
    ├── app/
    │   ├── layout.tsx                  # Root layout & metadata
    │   ├── page.tsx                    # Static-compatible root page
    │   ├── globals.css                 # Tailwind CSS 4 + Leaflet styling
    │   └── api/                        # Rate-limited, Zod-validated Next.js API routes
    │       ├── air-quality/route.ts
    │       ├── chat/route.ts
    │       ├── health/route.ts
    │       ├── locations/route.ts
    │       ├── recommendations/route.ts
    │       └── routine/route.ts
    ├── components/
    │   ├── AirAwareApp.tsx             # 3-column desktop / responsive mobile shell
    │   ├── AirQualityModule.tsx        # CPCB dashboard, Recharts trends & city comparison
    │   ├── AqiMap.tsx                  # XSS-safe Leaflet + OpenStreetMap view
    │   ├── RightAiPanel.tsx            # 11-field lifestyle editor, 3 personas & alerts
    │   ├── RoutineModule.tsx           # 7-slot daily schedule & habit comparison
    │   ├── IndoorAirModule.tsx         # 5-room optimizer & HEPA CADR sizing calculator
    │   ├── SustainableChoicesModule.tsx# Cleaner alternatives with AQI safety gates
    │   ├── ImpactTrackerModule.tsx     # Transparent CO2 & vehicle-km calculator
    │   ├── CommunityModule.tsx         # Neighborhood groups, 5 challenges & badges
    │   ├── LearnModule.tsx             # Interactive educational cards & SVG diagrams
    │   ├── AirBuddyModule.tsx          # Grounded AI chatbot + 108/112 emergency guide
    │   └── SettingsModule.tsx          # Demo toggle, alerts, Supabase Auth & JSON export
    ├── lib/
    │   ├── ai-engine.ts                # Server-only Google Gemini + Zod validation
    │   ├── client-api.ts               # Dual-mode API / browser Open-Meteo adapter
    │   ├── cpcb-aqi.ts                 # Official India CPCB NAQI breakpoint engine
    │   ├── demo-data.ts                # Indian cities, PINs, 3 personas & room guides
    │   ├── environmental-service.ts    # Open-Meteo integration, TTL cache & smart alerts
    │   ├── impact-calculator.ts        # Mobility & grid CO2 abatement calculations
    │   ├── rate-limit.ts               # Sliding-window rate limiter (429)
    │   ├── rule-engine.ts              # Client-safe deterministic AI fallback engine
    │   ├── sanitize.ts                 # HTML escaping & prompt sanitization utilities
    │   ├── supabase.ts                 # Browser/server Supabase client helpers
    │   ├── ttl-cache.ts                # Generic bounded TTL cache
    │   ├── validation.ts               # Strict bounded Zod schemas
    │   └── __tests__/
    │       ├── api-routes.test.ts      # API route handler & 400 validation tests (5)
    │       ├── cpcb-aqi.test.ts        # CPCB, impact, AI, routine & alert tests (7)
    │       └── security-and-cache.test.ts # XSS, prompt, rate-limit & cache tests (5)
    └── types/
        └── airaware.ts                 # Strict domain interfaces & unions
```

---

## 🚀 Quickstart, Verification & Deployment

### Prerequisites
- **Node.js**: v20+ recommended (verified on v24.17.0)
- **npm**: v10+

### 1. Install & Configure
```bash
npm install
cp .env.example .env.local   # Optional: add GEMINI_API_KEY and Supabase keys
```

### 2. Verify TypeScript, Tests & Build
```bash
npm run typecheck
npm test
npm run build
```

### 3. Run Locally
```bash
npm run dev                  # Development server at http://localhost:3000
# or after build:
npm start                    # Production server at http://localhost:3000
```

### Observed Production & Endpoint Verification Output
```text
> npm run typecheck   --> 0 errors
> npm test            --> Test Files 3 passed (3) | Tests 17 passed (17)
> npm run build       --> Route / First Load JS: 239 kB (static export: 248 kB)
> GET /api/health     --> 200 OK {"aqiStandard":"India CPCB NAQI (0-500)"}
> GET /api/air-quality?id=delhi-ncr --> Live Open-Meteo CPCB NAQI computed
> Live HTTP Headers   --> X-Frame-Options: DENY | X-Content-Type-Options: nosniff | CSP Active
```

### Deployment Options
- **GitHub Pages (Live):** Automated via [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) on every push to `main`.
- **Full-Stack (Vercel + Supabase):** Execute [`supabase/schema.sql`](supabase/schema.sql) in Supabase SQL Editor and deploy to Vercel with `GEMINI_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.

---

## 📜 Ethical Considerations & Disclaimers

1. **Medical Advisory Boundary:** AirAware AI provides preventive environmental exposure guidance grounded in India CPCB NAQI thresholds and does not replace professional medical diagnosis or treatment. For acute breathing distress, contact **108 / 112** immediately.
2. **Data & AI Transparency:** Live readings come from Open-Meteo Air Quality & Weather APIs; whenever live feeds are unavailable or Demo Mode is active, simulated data is unmistakably labeled **`DEMO DATA`**.
3. **Privacy-First Design:** Geolocation runs only with explicit user consent, community leaderboards use anonymous aliases, and users can export or delete saved local preferences at any time.
