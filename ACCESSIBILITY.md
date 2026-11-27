# Accessibility Audit (WCAG 2.1 AA) — AirAware AI

## 1. Semantic Landmarks & Keyboard Navigation
- `"Skip to main content"` link targeting `<main id="main-content" tabIndex={-1}>`.
- `aria-current="page"` on active navigation buttons across desktop sidebar, mobile drawer, and bottom mobile bar.
- Visible `focus-visible:ring-2 focus-visible:ring-emerald-600` rings across interactive inputs, buttons, and map containers.
- City comparison cards use semantic `<button type="button" aria-pressed={...}>` elements rather than clickable `<div>` containers.

## 2. Twin Representation & Assistive Technology Support
- **Chart `.sr-only` Twin Tables (`src/components/AirQualityModule.tsx`)**: Both the 24-hour CPCB AQI forecast AreaChart and 7-day pollution trend BarChart provide adjacent `.sr-only` HTML `<table>` summaries with `<caption>` and `<th scope="col">`.
- **Modals & Drawers (`RightAiPanel.tsx`, `AirAwareApp.tsx`)**: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, and `Escape` key dismissal.
- **Interactive Controls & Live Regions**: `role="progressbar"` (`aria-valuenow/min/max`) and `role="checkbox"` (`aria-checked`) in `RoutineModule.tsx`; `role="log"` and `aria-live="polite"` in `AirBuddyModule.tsx`; `role="alert"` on severe smog banners.
- **Non-Color-Dependent Encoding**: All 6 CPCB NAQI categories combine color indicators with explicit category labels (`Good` through `Severe`), numeric readouts, and Lucide icons.
