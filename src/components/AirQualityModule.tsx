"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  Compass,
  Droplets,
  Gauge,
  Loader2,
  MapPin,
  Navigation,
  Plus,
  RefreshCw,
  Search,
  Thermometer,
  Wind,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ErrorBoundary from "@/components/ErrorBoundary";
import { clientSearchLocations } from "@/lib/client-api";
import { getCpcbStyle } from "@/lib/cpcb-aqi";
import type { AirQualitySnapshot, LocationOption } from "@/types/airaware";

const AqiMap = dynamic(() => import("@/components/AqiMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-72 w-full items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-xs text-slate-600">
      <Loader2 className="mr-2 h-4 w-4 animate-spin text-emerald-700" />
      Loading interactive map...
    </div>
  ),
});

interface AirQualityModuleProps {
  mode: "overview" | "air-quality";
  snapshot: AirQualitySnapshot;
  savedLocations: LocationOption[];
  comparisonSnapshots: AirQualitySnapshot[];
  loading: boolean;
  onRefresh: () => void;
  onSelectLocation: (loc: LocationOption) => void;
  onSaveLocation: (loc: LocationOption) => void;
  onAddComparisonLocation: (loc: LocationOption) => void;
  onUseGeolocation: () => void;
  geolocating: boolean;
}

const CPCB_LEGEND = [
  { label: "Good", range: "0-50", color: "bg-emerald-600" },
  { label: "Satisfactory", range: "51-100", color: "bg-lime-600" },
  { label: "Moderate", range: "101-200", color: "bg-amber-500" },
  { label: "Poor", range: "201-300", color: "bg-orange-500" },
  { label: "Very Poor", range: "301-400", color: "bg-red-600" },
  { label: "Severe", range: "401-500", color: "bg-rose-900" },
];

export default function AirQualityModule({
  mode,
  snapshot,
  savedLocations,
  comparisonSnapshots,
  loading,
  onRefresh,
  onSelectLocation,
  onSaveLocation,
  onAddComparisonLocation,
  onUseGeolocation,
  geolocating,
}: AirQualityModuleProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<LocationOption[]>([]);
  const [searching, setSearching] = useState(false);

  const style = getCpcbStyle(snapshot.category);
  const needlePct = Math.min(100, Math.max(2, (snapshot.aqi / 500) * 100));

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const results = await clientSearchLocations(searchQuery.trim());
      setSearchResults(results);
    } finally {
      setSearching(false);
    }
  }

  const pollutantCards = [
    { label: "PM2.5", value: snapshot.pollutants.pm25, unit: "ug/m3", safeNote: "24h CPCB ref: 60" },
    { label: "PM10", value: snapshot.pollutants.pm10, unit: "ug/m3", safeNote: "24h CPCB ref: 100" },
    {
      label: "NO2",
      value: snapshot.pollutants.no2,
      unit: "ug/m3",
      safeNote: "Traffic exhaust",
    },
    {
      label: "SO2",
      value: snapshot.pollutants.so2,
      unit: "ug/m3",
      safeNote: "Fuel/industrial",
    },
    {
      label: "CO",
      value: snapshot.pollutants.co,
      unit: "mg/m3",
      safeNote: "Combustion gas",
    },
    {
      label: "O3",
      value: snapshot.pollutants.o3,
      unit: "ug/m3",
      safeNote: "Ground ozone",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Location Search & Quick Switcher */}
      <div className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <form onSubmit={handleSearch} className="flex flex-1 items-center gap-2" role="search" aria-label="Search city or Indian PIN code">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
              <label htmlFor="location-search-input" className="sr-only">
                Enter Indian city or 6-digit PIN code
              </label>
              <input
                id="location-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter Indian city or 6-digit PIN code (e.g. Delhi, 110085, 400053)..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-emerald-600 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#113C2E] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
            >
              {searching ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Search className="h-4 w-4" aria-hidden="true" />}
              Find
            </button>
            <button
              type="button"
              onClick={onUseGeolocation}
              disabled={geolocating}
              title="Use browser GPS location"
              aria-label="Use browser GPS location"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              {geolocating ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Navigation className="h-4 w-4 text-sky-600" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">My Location</span>
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Saved locations">
            {savedLocations.map((loc) => {
              const active = loc.id === snapshot.location.id;
              return (
                <button
                  key={loc.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectLocation(loc)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                    active
                      ? "bg-emerald-700 text-white shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
                  }`}
                >
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  {loc.city}
                  {loc.pinCode ? ` (${loc.pinCode})` : ""}
                </button>
              );
            })}
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              aria-label="Refresh air quality readings"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
              Refresh
            </button>
          </div>
        </div>

        {searchResults.length > 0 && (
          <div
            className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3"
            aria-live="polite"
          >
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Results:
            </span>
            {searchResults.map((res) => (
              <div
                key={res.id}
                className="flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 text-xs"
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectLocation(res);
                    onSaveLocation(res);
                    setSearchResults([]);
                    setSearchQuery("");
                  }}
                  className="font-semibold text-emerald-950 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded"
                >
                  {res.name}
                </button>
                <button
                  type="button"
                  onClick={() => onAddComparisonLocation(res)}
                  title="Add to comparison"
                  aria-label={`Add ${res.name} to city comparison`}
                  className="ml-1 rounded-md bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-emerald-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  +Compare
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Hero CPCB AQI Banner */}
      <section
        aria-live="polite"
        aria-label="Current air quality summary"
        className={`rounded-3xl border ${style.border} bg-white p-6 shadow-sm`}
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
                <Gauge className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                {snapshot.standard}
              </span>
              {snapshot.isDemoData ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 border border-amber-300">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  DEMO DATA
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
                  LIVE FEED
                </span>
              )}
              <span className="text-xs text-slate-600">
                Updated{" "}
                {new Date(snapshot.lastUpdatedIso).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {snapshot.location.name}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-700">
              {snapshot.healthGuidance}
            </p>
            <p className="text-xs text-slate-600">
              Source: <span className="font-medium text-slate-800">{snapshot.dataSource}</span>
              {snapshot.fallbackReason ? ` — ${snapshot.fallbackReason}` : ""}
            </p>
          </div>

          <div className="flex items-center gap-5 rounded-2xl bg-slate-50 p-5 border border-slate-200/70 min-w-[260px]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                Current CPCB AQI
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-5xl font-extrabold tracking-tight text-slate-900">
                  {snapshot.aqi}
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${style.badgeBg} ${style.badgeText}`}
                >
                  {snapshot.category}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-700">
                Prominent pollutant:{" "}
                <span className="font-semibold text-slate-900">
                  {snapshot.prominentPollutant}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* CPCB 6-tier spectrum bar */}
        <div className="mt-6">
          <div className="relative h-3 w-full overflow-hidden rounded-full flex" aria-hidden="true">
            {CPCB_LEGEND.map((item) => (
              <div key={item.label} className={`h-full flex-1 ${item.color}`} />
            ))}
          </div>
          <div className="relative h-3" aria-hidden="true">
            <div
              className="absolute -top-1 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-white bg-slate-900 shadow"
              style={{ left: `${needlePct}%` }}
            />
          </div>
          <div className="mt-1 grid grid-cols-3 gap-2 text-[11px] text-slate-700 sm:grid-cols-6">
            {CPCB_LEGEND.map((item) => (
              <div key={item.label} className="flex items-center gap-1.5">
                <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} aria-hidden="true" />
                <span className="font-medium">{item.label}</span>
                <span className="text-slate-600">({item.range})</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pollutants & Weather Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {pollutantCards.map((p) => (
          <div
            key={p.label}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                {p.label}
              </span>
              <span className="text-[11px] text-slate-600">{p.unit}</span>
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {p.value !== null ? p.value : "N/A"}
            </p>
            <p className="mt-1 text-[11px] text-slate-600">{p.safeNote}</p>
          </div>
        ))}
      </div>

      {/* Weather & Dispersion Context */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="rounded-xl bg-sky-50 p-2.5 text-sky-700" aria-hidden="true">
            <Thermometer className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-slate-600">Temperature</p>
            <p className="text-lg font-bold text-slate-900">{snapshot.weather.temperatureC} °C</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="rounded-xl bg-sky-50 p-2.5 text-sky-700" aria-hidden="true">
            <Droplets className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-slate-600">Relative Humidity</p>
            <p className="text-lg font-bold text-slate-900">{snapshot.weather.humidityPct}%</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700" aria-hidden="true">
            <Wind className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-slate-600">Wind Speed &amp; Dir</p>
            <p className="text-lg font-bold text-slate-900">
              {snapshot.weather.windSpeedKmh} km/h {snapshot.weather.windDirectionLabel}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div
            className={`rounded-xl p-2.5 ${
              snapshot.weather.inversionRisk === "High"
                ? "bg-orange-50 text-orange-700"
                : "bg-emerald-50 text-emerald-700"
            }`}
            aria-hidden="true"
          >
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-slate-600">Inversion Trap Risk</p>
            <p className="text-lg font-bold text-slate-900">{snapshot.weather.inversionRisk}</p>
          </div>
        </div>
      </div>

      {/* Charts: 24h Forecast & 7-day Trend */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div
          role="region"
          aria-label="Next 24-hour CPCB AQI forecast chart"
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
        >
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Next 24-Hour CPCB AQI Forecast</h3>
              <p className="text-xs text-slate-600">
                Hourly dispersion outlook to time errands &amp; ventilation
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700">
              24h Hourly
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={snapshot.hourlyForecast}>
                <defs>
                  <linearGradient id="aqiGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="hourLabel" tick={{ fontSize: 11, fill: "#475569" }} interval={3} />
                <YAxis tick={{ fontSize: 11, fill: "#475569" }} domain={[0, "auto"]} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="aqi"
                  name="CPCB AQI"
                  stroke="#059669"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#aqiGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="sr-only">
            <table>
              <caption>Next 24-hour CPCB AQI forecast values</caption>
              <thead>
                <tr>
                  <th scope="col">Hour</th>
                  <th scope="col">CPCB AQI</th>
                  <th scope="col">Category</th>
                </tr>
              </thead>
              <tbody>
                {snapshot.hourlyForecast.slice(0, 12).map((h) => (
                  <tr key={h.timeIso}>
                    <td>{h.hourLabel}</td>
                    <td>{h.aqi}</td>
                    <td>{h.category}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div
          role="region"
          aria-label="7-day pollution trend chart"
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
        >
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">7-Day Pollution Trend</h3>
              <p className="text-xs text-slate-600">Daily average vs peak CPCB AQI</p>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700">
              7 Days
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={snapshot.sevenDayTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="dayLabel" tick={{ fontSize: 11, fill: "#475569" }} />
                <YAxis tick={{ fontSize: 11, fill: "#475569" }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="aqiAvg" name="Avg AQI" fill="#0f766e" radius={[6, 6, 0, 0]} />
                <Bar dataKey="aqiMax" name="Peak AQI" fill="#ea580c" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="sr-only">
            <table>
              <caption>7-day CPCB AQI daily average and peak summary</caption>
              <thead>
                <tr>
                  <th scope="col">Day</th>
                  <th scope="col">Average AQI</th>
                  <th scope="col">Peak AQI</th>
                </tr>
              </thead>
              <tbody>
                {snapshot.sevenDayTrend.map((d) => (
                  <tr key={d.dateIso}>
                    <td>{d.dayLabel}</td>
                    <td>{d.aqiAvg}</td>
                    <td>{d.aqiMax}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Location Comparison & Map */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ArrowLeftRight className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <h3 className="text-base font-bold text-slate-900">Compare City Air Quality</h3>
            </div>
            <span className="text-xs text-slate-600">India CPCB NAQI</span>
          </div>
          <div className="space-y-2.5" role="list" aria-label="City air quality comparison list">
            {comparisonSnapshots.map((comp) => {
              const compStyle = getCpcbStyle(comp.category);
              const isCurrent = comp.location.id === snapshot.location.id;
              return (
                <button
                  key={comp.location.id}
                  type="button"
                  aria-pressed={isCurrent}
                  onClick={() => onSelectLocation(comp.location)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                    isCurrent
                      ? "border-emerald-500 bg-emerald-50/60"
                      : "border-slate-200/70 bg-slate-50/70 hover:border-emerald-300"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">{comp.location.name}</p>
                      {comp.isDemoData && (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                          DEMO
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600">
                      PM2.5: {comp.pollutants.pm25} ug/m3 · Wind: {comp.weather.windSpeedKmh} km/h
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-extrabold text-slate-900">{comp.aqi}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${compStyle.badgeBg} ${compStyle.badgeText}`}
                    >
                      {comp.category}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
          {mode === "air-quality" && (
            <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-600">
              <Plus className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              Search any city or Indian PIN above and click <strong>+Compare</strong> to add it here.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Neighborhood Monitoring Map</h3>
            <span className="text-xs text-slate-600">Leaflet + OpenStreetMap</span>
          </div>
          <ErrorBoundary fallbackTitle="Interactive Map Temporarily Unavailable">
            <AqiMap
              activeSnapshot={snapshot}
              comparisonSnapshots={comparisonSnapshots}
              onSelectLocation={onSelectLocation}
            />
          </ErrorBoundary>
        </div>
      </div>
    </div>
  );
}
