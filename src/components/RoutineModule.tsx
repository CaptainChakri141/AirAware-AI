"use client";

import { useState } from "react";
import {
  BookmarkCheck,
  CalendarClock,
  CheckCircle2,
  Circle,
  GitCompare,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { getCpcbStyle } from "@/lib/cpcb-aqi";
import type { DailyRoutinePlan } from "@/types/airaware";

interface RoutineModuleProps {
  routine: DailyRoutinePlan | null;
  savedRoutines: DailyRoutinePlan[];
  loading: boolean;
  onGenerateRoutine: () => void;
  onSaveRoutine: () => void;
  onToggleActivity: (activityId: string) => void;
}

export default function RoutineModule({
  routine,
  savedRoutines,
  loading,
  onGenerateRoutine,
  onSaveRoutine,
  onToggleActivity,
}: RoutineModuleProps) {
  const [showComparison, setShowComparison] = useState(true);
  const [justSaved, setJustSaved] = useState(false);

  const completedCount =
    routine?.activities.filter((a) => a.completed).length ?? 0;
  const totalCount = routine?.activities.length ?? 0;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const highPollutionProtectedSlots =
    routine?.activities.filter((a) => a.aqiAtSlot >= 201).length ?? 0;

  function handleSave() {
    onSaveRoutine();
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2500);
  }

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-emerald-700" aria-hidden="true" />
              <h2 className="text-xl font-bold text-slate-900">
                Smart Daily Routine Generator
              </h2>
              {routine && (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900 border border-emerald-200">
                  {routine.engine === "gemini" ? "Gemini AI Planned" : "Forecast-Synced"}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Time-slotted actions mapped to your 24-hour CPCB AQI forecast and lifestyle profile.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={showComparison}
              onClick={() => setShowComparison((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                showComparison
                  ? "border-sky-600 bg-sky-50 text-sky-900"
                  : "border-slate-200 bg-white text-slate-700"
              }`}
            >
              <GitCompare className="h-4 w-4" aria-hidden="true" />
              {showComparison ? "Hide Habit Comparison" : "Compare vs Old Habits"}
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={!routine}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
              {justSaved ? "Saved!" : "Save Routine"}
            </button>

            <button
              type="button"
              onClick={onGenerateRoutine}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#113C2E] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              )}
              {routine ? "Regenerate Routine" : "Generate Routine"}
            </button>
          </div>
        </div>

        {/* Completion Progress Bar */}
        {routine && (
          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="md:col-span-2 rounded-2xl bg-slate-50 p-4 border border-slate-200/70">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">
                  Today&apos;s Clean-Air Completion ({routine.locationName})
                </span>
                <span className="font-bold text-emerald-800">
                  {completedCount}/{totalCount} activities ({progressPct}%)
                </span>
              </div>
              <div
                className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
                role="progressbar"
                aria-valuenow={progressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Daily routine completion percentage"
              >
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs">
              <p className="flex items-center gap-1.5 font-bold text-emerald-950">
                <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                Routine vs Previous Habits
              </p>
              <p className="mt-1 text-emerald-900">
                Replaces <strong>{totalCount}</strong> unguided slots with AQI-timed actions,
                shielding <strong>{highPollutionProtectedSlots}</strong> high-pollution slots.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Routine Timeline */}
      {loading && !routine ? (
        <div className="flex items-center justify-center rounded-3xl border border-slate-200 bg-white py-16 text-sm text-slate-600">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-emerald-600" aria-hidden="true" />
          Building your AQI-aware daily schedule...
        </div>
      ) : routine ? (
        <div className="space-y-3" role="list" aria-label="Daily routine schedule">
          {routine.activities.map((act) => {
            const slotStyle = getCpcbStyle(act.categoryAtSlot);
            return (
              <div
                key={act.id}
                role="listitem"
                className={`rounded-2xl border p-4 transition shadow-sm ${
                  act.completed
                    ? "border-emerald-200 bg-emerald-50/40"
                    : "border-slate-200/80 bg-white hover:border-emerald-300"
                }`}
              >
                <div className="flex items-start gap-4">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={act.completed}
                    onClick={() => onToggleActivity(act.id)}
                    aria-label={`Mark ${act.timeSlot} ${act.title} as ${
                      act.completed ? "incomplete" : "completed"
                    }`}
                    className="mt-0.5 shrink-0 rounded-full text-emerald-700 hover:scale-105 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  >
                    {act.completed ? (
                      <CheckCircle2 className="h-6 w-6 fill-emerald-600 text-white" aria-hidden="true" />
                    ) : (
                      <Circle className="h-6 w-6 text-slate-400 hover:text-emerald-600" aria-hidden="true" />
                    )}
                  </button>

                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
                          {act.timeSlot}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                          {act.tag}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="text-slate-600">Forecast AQI:</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${slotStyle.badgeBg} ${slotStyle.badgeText}`}
                        >
                          {act.aqiAtSlot} · {act.categoryAtSlot}
                        </span>
                      </div>
                    </div>

                    <h3
                      className={`text-base font-bold ${
                        act.completed ? "line-through text-slate-600" : "text-slate-900"
                      }`}
                    >
                      {act.title}
                    </h3>
                    <p className="text-sm text-slate-700">{act.description}</p>

                    {showComparison && (
                      <div className="mt-2 grid grid-cols-1 gap-2 rounded-xl bg-slate-50 p-3 text-xs sm:grid-cols-2 border border-slate-200/70">
                        <div>
                          <span className="font-semibold text-rose-800">Previous Habit: </span>
                          <span className="text-slate-700">{act.previousHabit}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-emerald-900">Clean-Air Gain: </span>
                          <span className="text-slate-700">{act.exposureReductionNote}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Saved Routines History */}
      {savedRoutines.length > 0 && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-900">
              Saved Routines ({savedRoutines.length})
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {savedRoutines.map((sr) => (
              <div
                key={sr.id}
                className="rounded-xl border border-slate-200/70 bg-slate-50 p-3 text-xs"
              >
                <p className="font-bold text-slate-900">{sr.dateLabel}</p>
                <p className="text-slate-600">
                  {sr.locationName} · {sr.profileName}
                </p>
                <p className="mt-1 text-emerald-800 font-medium">
                  {sr.activities.filter((a) => a.completed).length}/{sr.activities.length} actions completed
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
