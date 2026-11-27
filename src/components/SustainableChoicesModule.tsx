"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Leaf,
  Star,
} from "lucide-react";
import { SUSTAINABLE_ALTERNATIVES } from "@/lib/demo-data";
import type { AirQualitySnapshot, SustainableAlternative } from "@/types/airaware";

interface SustainableChoicesModuleProps {
  snapshot: AirQualitySnapshot;
  adoptedIds: string[];
  onToggleAdopt: (alt: SustainableAlternative) => void;
}

const CATEGORIES = ["All", "Transport", "Energy", "Waste", "Cooking", "Consumption"] as const;

export default function SustainableChoicesModule({
  snapshot,
  adoptedIds,
  onToggleAdopt,
}: SustainableChoicesModuleProps) {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>("All");

  const items = SUSTAINABLE_ALTERNATIVES.filter((a) =>
    filter === "All" ? true : a.category === filter
  );

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Leaf className="h-5 w-5 text-emerald-700" />
              <h2 className="text-xl font-bold text-slate-900">
                Sustainable Alternatives Finder
              </h2>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Replace high-emission everyday routines with practical, cleaner options.
            </p>
          </div>
          <div className="rounded-xl bg-slate-100 px-3.5 py-2 text-xs text-slate-700">
            <strong>Data Transparency:</strong> Air quality readings are{" "}
            {snapshot.isDemoData ? "DEMO DATA" : "measured/modeled"}; emissions savings below are{" "}
            <strong>estimated impacts</strong>.
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === c
                  ? "bg-[#113C2E] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-emerald-50"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {items.map((alt) => {
          const adopted = adoptedIds.includes(alt.id);
          const unsafeForOutdoor =
            alt.isAqiConditional && alt.safeMaxAqi && snapshot.aqi > alt.safeMaxAqi;

          return (
            <div
              key={alt.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 shadow-sm transition ${
                adopted
                  ? "border-emerald-400 bg-emerald-50/40"
                  : "border-slate-200/80 bg-white"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                    {alt.category}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600">
                    {alt.measurementNote}
                  </span>
                </div>

                {/* Original -> Alternative */}
                <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100 space-y-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-700">
                      Original High-Emission Activity
                    </p>
                    <p className="text-sm font-semibold text-slate-800">
                      {alt.originalActivity}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-700">
                    <ArrowRight className="h-4 w-4 shrink-0" />
                    <p className="text-sm font-bold text-emerald-950">
                      {alt.recommendedAlternative}
                    </p>
                  </div>
                </div>

                {unsafeForOutdoor && (
                  <div className="flex items-start gap-2 rounded-xl border border-orange-200 bg-orange-50 p-2.5 text-xs text-orange-950">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
                    <span>
                      Current CPCB AQI is <strong>{snapshot.aqi}</strong> (above safe walking/cycling
                      threshold of {alt.safeMaxAqi}). Prefer covered public transit or N95/FFP2
                      protection today.
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-100 bg-white p-2.5">
                    <p className="font-semibold text-slate-500">Estimated Emissions Reduction</p>
                    <p className="mt-0.5 font-bold text-emerald-800">
                      {alt.estimatedEmissionsReduction}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-white p-2.5">
                    <p className="font-semibold text-slate-500">Cost Comparison</p>
                    <p className="mt-0.5 font-semibold text-slate-800">{alt.costComparison}</p>
                  </div>
                </div>

                <p className="text-xs text-slate-600">
                  <strong className="text-slate-800">Long-term benefit:</strong>{" "}
                  {alt.longTermBenefit}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <div className="flex items-center gap-1 text-xs text-slate-600">
                  <span className="font-semibold mr-1">Convenience:</span>
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < alt.convenienceRating
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300"
                      }`}
                    />
                  ))}
                </div>

                <button
                  onClick={() => onToggleAdopt(alt)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    adopted
                      ? "bg-emerald-700 text-white"
                      : "bg-slate-900 text-white hover:bg-emerald-800"
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {adopted ? "Committed" : "Commit to Switch"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
