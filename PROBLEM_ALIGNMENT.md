# Problem Statement Alignment Matrix — AirAware AI

| Requirement | Implementation | Source File(s) |
| :--- | :--- | :--- |
| **India CPCB NAQI Standard Only** | Piecewise linear interpolation across `PM2.5`, `PM10`, `NO2`, `SO2`, `CO`, `O3` (`0–500`, 6 categories) | `src/lib/cpcb-aqi.ts` |
| **Live + Forecast Environmental Data** | Open-Meteo AQI & Weather (24h hourly + 7-day trend), Indian city/PIN search, GPS consent, multi-city compare, Leaflet map | `src/lib/environmental-service.ts`, `src/components/AirQualityModule.tsx`, `src/components/AqiMap.tsx` |
| **11-Field Lifestyle Personalization** | Location, age, occupation, commute, outdoor duration, household size, children/elderly, work pref, purifier, cooking/ventilation, goal + 3 personas | `src/components/RightAiPanel.tsx`, `src/lib/demo-data.ts` |
| **Morning–Nighttime AI Recommendations** | Structured JSON via Google Gemini (`@google/genai`) with 7 fields per action & transparent rule-based fallback | `src/lib/ai-engine.ts`, `src/lib/rule-engine.ts` |
| **Smart Daily Routine Planner** | 7-slot forecast-synced schedule, generate/regenerate, save, completion checkboxes, and habit comparison | `src/components/RoutineModule.tsx` |
| **Indoor Air Quality Optimizer** | 5 rooms, 4.5 ACH HEPA CADR sizer, DIY Corsi-Rosenthal option, EPA PM2.5 exposure estimator, explicit houseplant disclaimer | `src/components/IndoorAirModule.tsx`, `src/lib/exposure-calculator.ts` |
| **Sustainable Alternatives & Impact** | Alternatives catalog with AQI safety gates; transparent CO2 & km calculator distinguishing climate CO2 from local PM2.5 | `src/components/SustainableChoicesModule.tsx`, `src/components/ImpactTrackerModule.tsx`, `src/lib/impact-calculator.ts` |
| **AirBuddy Chatbot & Learn Hub** | Context-aware Q&A with `108/112` emergency guide + interactive SVG diagrams (CPCB, PM2.5/10, winter inversion) | `src/components/AirBuddyModule.tsx`, `src/components/LearnModule.tsx` |
| **Community, Smart Alerts & DB** | Neighborhood groups, 5 weekly challenges, 6 smart alert triggers, 13-table Supabase RLS schema, `DEMO DATA` badges | `src/components/CommunityModule.tsx`, `supabase/schema.sql` |
