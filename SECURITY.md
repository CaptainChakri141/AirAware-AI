# Security & Privacy Architecture — AirAware AI

## 1. HTTP Security Headers (`next.config.ts`)
- `Content-Security-Policy`: Restricts scripts, styles, images (self + OpenStreetMap tiles), network origins (self + Open-Meteo, Nominatim, Supabase), `frame-ancestors 'none'`, `base-uri 'self'`, and `form-action 'self'`.
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(self)`
- `poweredByHeader: false`

## 2. Input, Prompt & Rendering Defenses
- **DOM XSS Protection (`src/lib/sanitize.ts`, `src/components/AqiMap.tsx`)**: Escapes dynamic location names and CPCB categories via `escapeHtml()` before rendering Leaflet marker popups.
- **Prompt Injection Defense (`src/lib/ai-engine.ts`)**: Sanitizes untrusted user text (`sanitizePromptField`) and isolates safety rules inside Gemini's `systemInstruction` parameter.
- **Bounded Schema Validation (`src/lib/validation.ts`)**: Enforces strict numeric ranges, string length caps, and bounded forecast/trend arrays (`HourlyForecastPointSchema`, `DailyTrendPointSchema`).
- **Payload Size Guard (`src/lib/request-guard.ts`)**: Rejects oversized POST bodies (>64 KB) with HTTP `413 Payload Too Large` and malformed JSON with `400`.
- **Rate Limiting (`src/lib/rate-limit.ts`)**: Sliding-window per-IP rate limiting across `/api/air-quality` (`60/min`), `/api/locations` (`40/min`), `/api/recommendations` (`30/min`), `/api/routine` (`30/min`), and `/api/chat` (`30/min`) returning `429` + `Retry-After`.
- **CWE-209 Safe Errors**: API catch blocks return generic error payloads without exposing stack traces or internal state.

## 3. Data Privacy & Row Level Security (`supabase/schema.sql`)
- All 13 PostgreSQL tables enforce Row Level Security (`auth.uid() = user_id` for personal records).
- Community leaderboards display anonymized aliases only.
- Browser GPS geolocation is triggered strictly on explicit user click (`My Location`).
