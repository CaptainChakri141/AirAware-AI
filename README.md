# AirAware AI

**Breathe Smarter. Live Healthier. Build Cleaner Communities.**

AirAware AI turns live Indian air quality and weather data into practical daily decisions for families, students, commuters, and neighborhoods.

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square)
![Standard](https://img.shields.io/badge/AQI-India_CPCB_NAQI-059669?style=flat-square)
![Tests](https://img.shields.io/badge/Tests-17%2F17_Passing-16a34a?style=flat-square)

---

## Why AirAware AI?

- **India CPCB NAQI (0–500) Standard:** Computes official categories (`Good` to `Severe`) directly from `PM2.5`, `PM10`, `NO2`, `SO2`, `CO`, and `O3`—never mixing US EPA scales.
- **Action Over Raw Numbers:** Pairs live Open-Meteo data with an 11-field lifestyle profile to guide exercise, commuting, ventilation, and family protection.
- **Always Honest & Safe:** Clearly flags `DEMO DATA` when offline, avoids unsupported medical claims, and distinguishes global `CO2` reduction from local `PM2.5` exposure.

---

## Core Modules

| Module | What It Does |
| :--- | :--- |
| **Air Quality Dashboard** | Live CPCB AQI, 24h forecast, 7-day trend, city/PIN search, GPS location, city comparison & Leaflet map |
| **AI Lifestyle Assistant** | Morning–Nighttime guidance via Google Gemini AI (with rule-based fallback) & 3 ready-to-try demo personas |
| **Smart Daily Routine** | Forecast-synced 7-slot daily schedule with completion tracking and old-habit comparison |
| **Indoor Air Optimizer** | Room-by-room guidance (5 rooms), HEPA CADR sizing calculator & ventilation timing |
| **Sustainable Choices** | Cleaner transport, energy, cooking & waste alternatives with cost and convenience ratings |
| **Impact Tracker** | Transparent calculator for `CO2` avoided, vehicle km saved, transit trips & energy savings |
| **Community Challenges** | Neighborhood groups, weekly clean-air challenges, anonymized leaderboard & badges |
| **AirBuddy AI** | Context-aware Q&A chatbot grounded in your location & AQI, with `108/112` emergency guidance |
| **Smart Alerts & Learn** | Threshold/inversion alerts plus visual SVG guides on smog, `PM2.5` vs `PM10` & inversions |
| **Settings & Privacy** | Demo Mode toggle, alert preferences, Supabase Auth & one-click JSON export/delete |

---

## Engineering Standards

- **Code Quality:** Strict TypeScript (`strict: true`), modular utilities (`cpcb-aqi`, `impact-calculator`, `ttl-cache`, `rate-limit`, `sanitize`, `validation`), zero `any` schemas.
- **Security:** HTTP security headers (`CSP`, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`), server-only API keys, HTML-escaped Leaflet popups, sanitized AI prompts, Zod validation, IP rate limiting (`429`), and Supabase Row Level Security (`supabase/schema.sql`).
- **Efficiency:** 5-min / 1-hr server TTL caching, `AbortController` request cancellation, parallel API calls, and `next/dynamic` lazy loading (cutting `/` First Load JS from `319 kB` to `239 kB`).
- **Testing:** `npm run typecheck` (0 errors), `npm test` (17/17 Vitest tests across unit, security, and API routes), and verified `npm run build`.
- **Accessibility:** WCAG 2.1 AA skip link, `aria-current`, `aria-live` updates, `role="dialog"` + `Escape` modal handling, keyboard-accessible buttons, and high-contrast text.

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, Recharts, Leaflet, Lucide Icons
- **AI & Data:** Google Gemini API (`@google/genai`), Open-Meteo Air Quality & Weather APIs, OpenStreetMap / Nominatim
- **Database & Auth:** Supabase PostgreSQL (13 tables with RLS in [`supabase/schema.sql`](supabase/schema.sql)) + browser `localStorage` fallback

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure optional environment variables
cp .env.example .env.local

# 3. Verify & run
npm run typecheck
npm test
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)**.

> **Zero-config friendly:** The app runs out of the box without API keys—using Open-Meteo for live AQI, browser storage for preferences, and a deterministic environmental safety engine when `GEMINI_API_KEY` is unset.

---

## Deployment (Vercel + Supabase)

1. Run [`supabase/schema.sql`](supabase/schema.sql) in your Supabase SQL Editor.
2. Deploy the repo to **Vercel** and add `GEMINI_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in project settings.
