"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Bell,
  Clock,
  Edit3,
  Loader2,
  ShieldAlert,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import { SAMPLE_PROFILES } from "@/lib/demo-data";
import type {
  LocationOption,
  SmartAlert,
  StructuredAiResponse,
  TimeOfDay,
  UserLifestyleProfile,
} from "@/types/airaware";

interface RightAiPanelProps {
  profile: UserLifestyleProfile;
  savedLocations: LocationOption[];
  recommendations: StructuredAiResponse | null;
  loadingRecs: boolean;
  alerts: SmartAlert[];
  onSwitchProfile: (profile: UserLifestyleProfile) => void;
  onRefreshRecommendations: () => void;
  onDismissAlert: (id: string) => void;
}

const TIME_ORDER: TimeOfDay[] = ["Morning", "Afternoon", "Evening", "Nighttime"];

export default function RightAiPanel({
  profile,
  savedLocations,
  recommendations,
  loadingRecs,
  alerts,
  onSwitchProfile,
  onRefreshRecommendations,
  onDismissAlert,
}: RightAiPanelProps) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [draft, setDraft] = useState<UserLifestyleProfile>(profile);
  const [selectedTime, setSelectedTime] = useState<TimeOfDay | "All">("All");

  useEffect(() => {
    if (!editingProfile) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setEditingProfile(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editingProfile]);

  function openEditor() {
    setDraft(profile);
    setEditingProfile(true);
  }

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    onSwitchProfile(draft);
    setEditingProfile(false);
  }

  const filteredRecs =
    recommendations?.recommendations.filter((r) =>
      selectedTime === "All" ? true : r.time === selectedTime
    ) ?? [];

  return (
    <aside className="space-y-4" aria-label="Lifestyle personalization and AI insights">
      {/* Lifestyle Persona Switcher */}
      <div className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-900">Lifestyle Profile</h3>
          </div>
          <button
            type="button"
            onClick={openEditor}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-emerald-50 hover:text-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <Edit3 className="h-3 w-3" aria-hidden="true" />
            Customize (11 fields)
          </button>
        </div>

        <p className="mt-2 text-xs font-semibold text-emerald-900">{profile.displayName}</p>
        <p className="mt-0.5 text-[11px] text-slate-600">
          {profile.commuteMethod} · {profile.outdoorDurationMinutes} min/day outdoor ·{" "}
          {profile.hasAirPurifier ? "HEPA Purifier" : "No Purifier"}
        </p>

        <div className="mt-3">
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
            Demo Personas
          </p>
          <div className="grid grid-cols-1 gap-1.5" role="group" aria-label="Select demo persona">
            {SAMPLE_PROFILES.map((p) => {
              const active = p.id === profile.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSwitchProfile(p)}
                  className={`rounded-xl border px-3 py-1.5 text-left text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                    active
                      ? "border-emerald-600 bg-emerald-50 font-semibold text-emerald-950"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300"
                  }`}
                >
                  {p.displayName}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Smart Alerts */}
      {alerts.length > 0 && (
        <section
          aria-live="polite"
          aria-label="Active smart air quality alerts"
          className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4 shadow-sm"
        >
          <div className="mb-2 flex items-center gap-2">
            <Bell className="h-4 w-4 text-orange-700" aria-hidden="true" />
            <h3 className="text-sm font-bold text-orange-950">
              Smart Alerts ({alerts.length})
            </h3>
          </div>
          <div className="space-y-2">
            {alerts.slice(0, 3).map((alert) => (
              <div
                key={alert.id}
                className="relative rounded-xl border border-orange-200/80 bg-white p-3 text-xs"
              >
                <button
                  type="button"
                  onClick={() => onDismissAlert(alert.id)}
                  aria-label={`Dismiss alert: ${alert.title}`}
                  className="absolute right-2 top-2 rounded p-0.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <p className="pr-5 font-bold text-slate-900">{alert.title}</p>
                <p className="mt-1 text-slate-700">{alert.message}</p>
                <p className="mt-1 font-medium text-emerald-800">{alert.actionText}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* AI Recommendations Panel */}
      <section
        aria-live="polite"
        aria-label="Personalized AI action insights"
        className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-900">AI Action Insights</h3>
          </div>
          <button
            type="button"
            onClick={onRefreshRecommendations}
            disabled={loadingRecs}
            className="rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            {loadingRecs ? "Updating..." : "Refresh AI"}
          </button>
        </div>

        {loadingRecs && !recommendations ? (
          <div className="flex items-center justify-center py-8 text-xs text-slate-600">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-emerald-600" aria-hidden="true" />
            Analyzing AQI &amp; lifestyle profile...
          </div>
        ) : recommendations ? (
          <div className="mt-3 space-y-3">
            <div className="rounded-xl bg-[#0F2E24] p-3 text-white">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-emerald-300">
                  Risk: {recommendations.risk_level} ({recommendations.aqi_status})
                </span>
                <span className="rounded bg-white/15 px-2 py-0.5 text-[10px] uppercase">
                  {recommendations.engine === "gemini" ? "Gemini AI" : "Rule Engine"}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-emerald-50">
                {recommendations.summary}
              </p>
            </div>

            {/* Time of Day Tabs */}
            <div className="flex flex-wrap gap-1" role="group" aria-label="Filter recommendations by time of day">
              {(["All", ...TIME_ORDER] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={selectedTime === t}
                  onClick={() => setSelectedTime(t)}
                  className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                    selectedTime === t
                      ? "bg-emerald-700 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
              {filteredRecs.map((rec) => (
                <article
                  key={rec.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 border border-slate-200">
                      <Clock className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                      {rec.time}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        rec.priority === "High"
                          ? "bg-orange-100 text-orange-900"
                          : rec.priority === "Medium"
                            ? "bg-sky-100 text-sky-900"
                            : "bg-slate-200 text-slate-800"
                      }`}
                    >
                      {rec.priority} Priority
                    </span>
                  </div>
                  <p className="font-bold text-slate-900">{rec.action}</p>
                  <p className="text-slate-700">
                    <span className="font-semibold text-slate-800">Why:</span> {rec.reason}
                  </p>
                  <p className="text-emerald-900">
                    <span className="font-semibold">Benefit:</span> {rec.expected_benefit}
                  </p>
                  <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px] text-slate-700">
                    <div className="rounded bg-white px-2 py-1 border border-slate-200/70">
                      <span className="font-semibold">Cost:</span> {rec.estimated_cost}
                    </div>
                    <div className="rounded bg-white px-2 py-1 border border-slate-200/70">
                      <span className="font-semibold">Eco:</span> {rec.environmental_impact}
                    </div>
                  </div>
                  <p className="flex items-start gap-1 text-[11px] text-amber-900">
                    <ShieldAlert className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{rec.safety_limitations}</span>
                  </p>
                </article>
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-[11px] text-slate-700">
              <div className="flex items-start gap-1.5">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-700" aria-hidden="true" />
                <span>{recommendations.data_notice}</span>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {/* 11-Field Lifestyle Profile Modal */}
      {editingProfile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-modal-title"
          onClick={() => setEditingProfile(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 id="profile-modal-title" className="text-lg font-bold text-slate-900">
                  Personalize Lifestyle Profile (11 Attributes)
                </h2>
                <p className="text-xs text-slate-600">
                  Used alongside live CPCB AQI to tailor recommendations &amp; daily routines
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                aria-label="Close lifestyle profile modal"
                className="rounded-full p-1.5 text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-slate-700">
                Profile / Household Name
                <input
                  type="text"
                  required
                  value={draft.displayName}
                  onChange={(e) => setDraft({ ...draft, displayName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                />
              </label>

              <label className="block text-xs font-semibold text-slate-700">
                1. Primary Location
                <select
                  value={draft.locationId}
                  onChange={(e) => setDraft({ ...draft, locationId: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  {savedLocations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-semibold text-slate-700">
                2. Age Group
                <select
                  value={draft.ageGroup}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      ageGroup: e.target.value as UserLifestyleProfile["ageGroup"],
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <option value="18-25">18-25</option>
                  <option value="26-40">26-40</option>
                  <option value="41-60">41-60</option>
                  <option value="60+">60+</option>
                  <option value="Family Household">Family Household</option>
                </select>
              </label>

              <label className="block text-xs font-semibold text-slate-700">
                3. Occupation
                <input
                  type="text"
                  required
                  value={draft.occupation}
                  onChange={(e) => setDraft({ ...draft, occupation: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                />
              </label>

              <label className="block text-xs font-semibold text-slate-700">
                4. Daily Commuting Method
                <select
                  value={draft.commuteMethod}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      commuteMethod: e.target.value as UserLifestyleProfile["commuteMethod"],
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <option value="Private Car (Petrol/Diesel)">Private Car (Petrol/Diesel)</option>
                  <option value="Two-Wheeler">Two-Wheeler</option>
                  <option value="Public Metro / Bus">Public Metro / Bus</option>
                  <option value="Carpooling">Carpooling</option>
                  <option value="Walking / Cycling">Walking / Cycling</option>
                  <option value="Remote / Work From Home">Remote / Work From Home</option>
                </select>
              </label>

              <label className="block text-xs font-semibold text-slate-700">
                5. Typical Outdoor Duration (mins/day)
                <input
                  type="number"
                  min={0}
                  max={720}
                  value={draft.outdoorDurationMinutes}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      outdoorDurationMinutes: Number(e.target.value) || 0,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                />
              </label>

              <label className="block text-xs font-semibold text-slate-700">
                6. Household Size
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={draft.householdSize}
                  onChange={(e) =>
                    setDraft({ ...draft, householdSize: Number(e.target.value) || 1 })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                />
              </label>

              <label className="block text-xs font-semibold text-slate-700">
                8. Work Preference
                <select
                  value={draft.workPreference}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      workPreference: e.target.value as UserLifestyleProfile["workPreference"],
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <option value="Indoor">Indoor</option>
                  <option value="Outdoor">Outdoor</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </label>

              <label className="block text-xs font-semibold text-slate-700">
                10. Cooking Fuel &amp; Ventilation
                <select
                  value={draft.cookingFuelAndVentilation}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      cookingFuelAndVentilation: e.target
                        .value as UserLifestyleProfile["cookingFuelAndVentilation"],
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <option value="LPG/PNG + Exhaust Chimney">LPG/PNG + Exhaust Chimney</option>
                  <option value="LPG/PNG + Window Ventilation">LPG/PNG + Window Ventilation</option>
                  <option value="Electric Induction + Exhaust">Electric Induction + Exhaust</option>
                  <option value="Mixed / Limited Ventilation">Mixed / Limited Ventilation</option>
                  <option value="Solid Biomass / Kerosene">Solid Biomass / Kerosene</option>
                </select>
              </label>

              <label className="block text-xs font-semibold text-slate-700">
                11. Personal Sustainability Goal
                <select
                  value={draft.sustainabilityGoal}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      sustainabilityGoal: e.target
                        .value as UserLifestyleProfile["sustainabilityGoal"],
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <option value="Reduce Family Smog Exposure">Reduce Family Smog Exposure</option>
                  <option value="Lower Commute Emissions">Lower Commute Emissions</option>
                  <option value="Clean Indoor Air">Clean Indoor Air</option>
                  <option value="Zero-Waste & Energy Savings">Zero-Waste & Energy Savings</option>
                </select>
              </label>

              <label className="flex items-center gap-2 rounded-xl border border-slate-200 p-3 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={draft.hasChildrenOrElderly}
                  onChange={(e) =>
                    setDraft({ ...draft, hasChildrenOrElderly: e.target.checked })
                  }
                  className="h-4 w-4 accent-emerald-700"
                />
                7. Children or elderly family members at home
              </label>

              <label className="flex items-center gap-2 rounded-xl border border-slate-200 p-3 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={draft.hasAirPurifier}
                  onChange={(e) => setDraft({ ...draft, hasAirPurifier: e.target.checked })}
                  className="h-4 w-4 accent-emerald-700"
                />
                9. HEPA air purifier available at home
              </label>

              <div className="flex justify-end gap-2 sm:col-span-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#113C2E] px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  Save &amp; Update AI Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </aside>
  );
}
