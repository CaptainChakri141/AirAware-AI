# Efficiency & Performance Audit — AirAware AI

## 1. Server-Side Caching (`src/lib/ttl-cache.ts`, `src/lib/environmental-service.ts`)
- Bounded generic `TtlCache` (evicting oldest entries at capacity):
  - **5-minute TTL** for Open-Meteo AQI & weather snapshots keyed by rounded `lat,lon`.
  - **1-hour TTL** for geocoding & Indian PIN code resolution.
- HTTP `Cache-Control: public, max-age=120, stale-while-revalidate=300` on `/api/air-quality` and `max-age=300, stale-while-revalidate=600` on `/api/locations`.

## 2. Bundle Optimization & Code Splitting (`src/components/AirAwareApp.tsx`, `src/components/AirQualityModule.tsx`)
- Dynamic lazy loading via `next/dynamic` for `AqiMap` (Leaflet) and 8 secondary views (`RoutineModule`, `IndoorAirModule`, `SustainableChoicesModule`, `ImpactTrackerModule`, `CommunityModule`, `LearnModule`, `AirBuddyModule`, `SettingsModule`).
- Reduced initial `/` First Load JS from **319 kB → 239 kB** (-25%).

## 3. Concurrency & Race-Condition Prevention
- Skips redundant mount fetches when server-rendered data is already live.
- Runs AI recommendation and daily routine fetches concurrently via `Promise.all`.
- Cancels stale in-flight requests on rapid city/persona switches using `AbortController`.
