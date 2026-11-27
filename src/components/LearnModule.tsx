"use client";

import { useState } from "react";
import { BookOpen, Layers } from "lucide-react";
import { EDUCATION_TOPICS, type EducationTopic } from "@/lib/demo-data";

function TopicDiagram({ type }: { type: EducationTopic["diagramType"] }) {
  if (type === "cpcb-scale") {
    const tiers = [
      { label: "Good", range: "0-50", color: "#059669" },
      { label: "Satisfactory", range: "51-100", color: "#65a30d" },
      { label: "Moderate", range: "101-200", color: "#d97706" },
      { label: "Poor", range: "201-300", color: "#ea580c" },
      { label: "Very Poor", range: "301-400", color: "#dc2626" },
      { label: "Severe", range: "401-500", color: "#881337" },
    ];
    return (
      <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
        <p className="mb-2 text-xs font-bold text-slate-700">
          India CPCB National Air Quality Index (NAQI) 6-Category Scale
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-6">
          {tiers.map((t) => (
            <div
              key={t.label}
              className="rounded-xl p-2.5 text-white text-center"
              style={{ backgroundColor: t.color }}
            >
              <p className="text-xs font-bold">{t.label}</p>
              <p className="text-[11px] opacity-90">{t.range}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === "pm-size") {
    return (
      <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
        <p className="mb-2 text-xs font-bold text-slate-700">
          Particle Diameter Comparison (Microns, um)
        </p>
        <svg viewBox="0 0 520 130" className="w-full max-w-xl" role="img" aria-label="PM2.5 vs PM10 vs human hair size diagram">
          <circle cx="80" cy="65" r="45" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
          <text x="80" y="68" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
            Human Hair
          </text>
          <text x="80" y="83" textAnchor="middle" fontSize="10" fill="#334155">
            50-70 um
          </text>

          <circle cx="235" cy="65" r="18" fill="#fb923c" stroke="#c2410c" strokeWidth="2" />
          <text x="235" y="103" textAnchor="middle" fontSize="11" fontWeight="700" fill="#9a3412">
            PM10 (&le;10 um)
          </text>
          <text x="235" y="117" textAnchor="middle" fontSize="9.5" fill="#475569">
            Road dust, pollen
          </text>

          <circle cx="385" cy="65" r="6" fill="#dc2626" />
          <text x="385" y="103" textAnchor="middle" fontSize="11" fontWeight="700" fill="#991b1b">
            PM2.5 (&le;2.5 um)
          </text>
          <text x="385" y="117" textAnchor="middle" fontSize="9.5" fill="#475569">
            Exhaust &amp; smoke (deep lung)
          </text>
        </svg>
      </div>
    );
  }

  if (type === "inversion") {
    return (
      <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
        <p className="mb-2 text-xs font-bold text-slate-700">
          How Winter Temperature Inversion Traps Urban Smog
        </p>
        <svg viewBox="0 0 520 145" className="w-full max-w-xl" role="img" aria-label="Temperature inversion trapping ground-level smog">
          <rect x="10" y="10" width="500" height="38" rx="8" fill="#bae6fd" />
          <text x="260" y="33" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0369a1">
            Upper Atmosphere: Cool Air
          </text>

          <rect x="10" y="52" width="500" height="32" rx="8" fill="#fed7aa" stroke="#ea580c" strokeDasharray="4 3" />
          <text x="260" y="72" textAnchor="middle" fontSize="11" fontWeight="700" fill="#9a3412">
            Warm Inversion Lid (Prevents Vertical Rising)
          </text>

          <rect x="10" y="88" width="500" height="46" rx="8" fill="#e2e8f0" stroke="#64748b" />
          <text x="260" y="108" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
            Cold Surface Layer: Trapped Traffic Exhaust, Dust &amp; Biomass Smoke
          </text>
          <text x="260" y="124" textAnchor="middle" fontSize="10" fill="#475569">
            Calm wind (&lt;6 km/h) + high winter humidity slow dispersion until midday sun warms ground
          </text>
        </svg>
      </div>
    );
  }

  if (type === "indoor-outdoor") {
    return (
      <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
        <p className="mb-2 text-xs font-bold text-slate-700">
          Indoor vs Outdoor Air Balance
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs">
          <div className="rounded-xl bg-white p-3 border border-slate-200">
            <p className="font-bold text-orange-800">Outdoor Infiltration</p>
            <p className="mt-1 text-slate-600">Window gaps let 50-70% of outdoor PM2.5 drift inside.</p>
          </div>
          <div className="rounded-xl bg-white p-3 border border-slate-200">
            <p className="font-bold text-rose-800">Indoor Cooking &amp; Smoke</p>
            <p className="mt-1 text-slate-600">Frying without exhaust &amp; incense can exceed outdoor smog.</p>
          </div>
          <div className="rounded-xl bg-white p-3 border border-slate-200">
            <p className="font-bold text-emerald-800">Active Control</p>
            <p className="mt-1 text-slate-600">Ducted kitchen exhaust + sealed gaps + True HEPA H13 filtration.</p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export default function LearnModule() {
  const [selectedId, setSelectedId] = useState<string>(EDUCATION_TOPICS[0].id);
  const active =
    EDUCATION_TOPICS.find((t) => t.id === selectedId) ?? EDUCATION_TOPICS[0];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-emerald-700" />
          <h2 className="text-xl font-bold text-slate-900">
            Educational Air Quality Hub
          </h2>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Understand atmospheric science, CPCB health thresholds, and evidence-based household
          actions.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Topic Selector List */}
        <div className="space-y-2">
          {EDUCATION_TOPICS.map((topic) => {
            const isSel = topic.id === active.id;
            return (
              <button
                key={topic.id}
                onClick={() => setSelectedId(topic.id)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  isSel
                    ? "border-emerald-600 bg-[#0F2E24] text-white shadow-sm"
                    : "border-slate-200/80 bg-white text-slate-800 hover:border-emerald-300"
                }`}
              >
                <p className="text-sm font-bold">{topic.title}</p>
                <p
                  className={`mt-1 text-xs ${
                    isSel ? "text-emerald-100/80" : "text-slate-500"
                  }`}
                >
                  {topic.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Lesson Card */}
        <div className="lg:col-span-2 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-5">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-900">
              <Layers className="h-3.5 w-3.5" />
              Interactive Guide
            </span>
            <h3 className="mt-2 text-2xl font-bold text-slate-900">{active.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{active.subtitle}</p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-950">
            <span className="font-bold">Key Takeaway: </span>
            {active.keyTakeaway}
          </div>

          <TopicDiagram type={active.diagramType} />

          <div className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900">Essential Facts</h4>
            <ul className="space-y-2 text-sm text-slate-700">
              {active.bullets.map((b) => (
                <li
                  key={b}
                  className="rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5"
                >
                  {b}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
