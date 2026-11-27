"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckSquare,
  Fan,
  Flame,
  Home,
  Info,
  ShieldCheck,
  Sparkles,
  Thermometer,
  Wind,
} from "lucide-react";
import { INDOOR_ROOM_GUIDES } from "@/lib/demo-data";
import { calculateDailyPm25Exposure } from "@/lib/exposure-calculator";
import type {
  AirQualitySnapshot,
  IndoorRoomType,
  UserLifestyleProfile,
} from "@/types/airaware";

interface IndoorAirModuleProps {
  snapshot: AirQualitySnapshot;
  profile: UserLifestyleProfile;
}

const ROOMS: IndoorRoomType[] = [
  "Bedroom",
  "Living Room",
  "Kitchen",
  "Children's Room",
  "Office & Study Room",
];

export default function IndoorAirModule({
  snapshot,
  profile,
}: IndoorAirModuleProps) {
  const [selectedRoom, setSelectedRoom] = useState<IndoorRoomType>("Bedroom");
  const guide = INDOOR_ROOM_GUIDES[selectedRoom];
  const [roomAreaSqFt, setRoomAreaSqFt] = useState<number>(guide.typicalSqFt);
  const [ceilingHeightFt, setCeilingHeightFt] = useState<number>(9.5);
  const [usePurifierSim, setUsePurifierSim] = useState<boolean>(profile.hasAirPurifier);
  const [useN95Sim, setUseN95Sim] = useState<boolean>(snapshot.aqi >= 201);

  function selectRoom(room: IndoorRoomType) {
    setSelectedRoom(room);
    setRoomAreaSqFt(INDOOR_ROOM_GUIDES[room].typicalSqFt);
  }

  // CADR calculation: Volume (m3) * 4.5 Air Changes per Hour (for severe urban smog)
  const roomVolumeM3 = roomAreaSqFt * ceilingHeightFt * 0.0283168;
  const recommendedCadr = Math.round(roomVolumeM3 * 4.5);
  const exposureSim = calculateDailyPm25Exposure({
    ambientPm25UgM3: snapshot.pollutants.pm25,
    outdoorMinutesPerDay: profile.outdoorDurationMinutes,
    hasAirPurifier: usePurifierSim,
    usesN95Outdoors: useN95Sim,
  });

  const openWindowSafe = snapshot.aqi <= 150;

  return (
    <div className="space-y-6">
      {/* Room Selector & Outdoor-Aware Ventilation Banner */}
      <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Home className="h-5 w-5 text-emerald-700" aria-hidden="true" />
              <h2 className="text-xl font-bold text-slate-900">
                Indoor Air Quality Optimizer
              </h2>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Room-specific filtration, ventilation timing, and smoke-free protocols for{" "}
              <strong className="text-slate-800">{profile.displayName}</strong> (
              {profile.hasAirPurifier ? "HEPA available" : "No purifier"} ·{" "}
              {profile.cookingFuelAndVentilation}).
            </p>
          </div>

          <div
            className={`rounded-2xl border px-4 py-2.5 text-xs ${
              openWindowSafe
                ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                : "border-orange-200 bg-orange-50 text-orange-950"
            }`}
          >
            <p className="font-bold">
              Outdoor AQI in {snapshot.location.city}: {snapshot.aqi} ({snapshot.category})
            </p>
            <p className="mt-0.5">
              {openWindowSafe
                ? "Window ventilation is currently safe for 15-20 min cross-breezes."
                : "Keep road-facing windows closed; use HEPA filtration & kitchen exhaust."}
            </p>
          </div>
        </div>

        {/* 5 Room Tabs */}
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Select room for tailored indoor guidance">
          {ROOMS.map((room) => {
            const active = room === selectedRoom;
            return (
              <button
                key={room}
                type="button"
                aria-pressed={active}
                onClick={() => selectRoom(room)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                  active
                    ? "bg-[#113C2E] text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-900"
                }`}
              >
                {room}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scientific Honesty Callout on Houseplants */}
      <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50/80 p-4 text-xs text-sky-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
        <div>
          <span className="font-bold">Evidence-Based Note on Houseplants: </span>
          While indoor plants add comfort, peer-reviewed environmental studies confirm ordinary
          houseplants <strong>cannot meaningfully remove dangerous PM2.5 particulate pollution</strong>{" "}
          in real homes. Prioritize True HEPA H13 filtration, source elimination (no incense/smoking),
          and kitchen exhausts.
        </div>
      </div>

      {/* Room Detail Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Left 2 cols: Guidance */}
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <h3 className="text-base font-bold text-slate-900">
              {guide.room} Pollution Sources &amp; Prevention
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-rose-50/60 p-3.5 border border-rose-100">
                <p className="flex items-center gap-1.5 text-xs font-bold text-rose-900">
                  <Flame className="h-4 w-4" aria-hidden="true" />
                  Common Indoor Sources
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                  {guide.keySources.map((s) => (
                    <li key={s}>• {s}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-emerald-50/60 p-3.5 border border-emerald-100">
                <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Prevention &amp; Smoke Control
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                  {guide.preventionTips.map((t) => (
                    <li key={t}>• {t}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Wind className="h-4 w-4 text-sky-600" aria-hidden="true" />
                Ventilation Rule
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">
                {guide.ventilationRule}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Fan className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                HEPA Placement Guidance
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">
                {guide.purifierPlacement}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Thermometer className="h-4 w-4 text-sky-600" aria-hidden="true" />
                Humidity &amp; Monitoring
              </p>
              <p className="mt-2 text-xs text-slate-700">
                <strong>Target:</strong> {guide.humidityTarget}
              </p>
              <p className="mt-1.5 text-xs text-slate-700">{guide.monitoringTip}</p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <CheckSquare className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                Cleaning &amp; Maintenance
              </p>
              <ul className="mt-2 space-y-1 text-xs text-slate-700">
                {guide.maintenanceSchedule.map((m) => (
                  <li key={m}>• {m}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right col: Interactive HEPA CADR Sizer */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-emerald-900/15 bg-[#0F2E24] p-5 text-white shadow-sm">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-300" aria-hidden="true" />
              <h3 className="text-base font-bold">HEPA CADR Sizing Tool</h3>
            </div>
            <p className="mt-1 text-xs text-emerald-100/90">
              Calculates minimum Clean Air Delivery Rate for 4.5 Air Changes/Hour during winter smog.
            </p>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <div className="flex justify-between">
                  <label htmlFor="cadr-area-slider">{selectedRoom} Area</label>
                  <span className="font-bold text-emerald-300">{roomAreaSqFt} sq ft</span>
                </div>
                <input
                  id="cadr-area-slider"
                  type="range"
                  min={60}
                  max={600}
                  step={10}
                  value={roomAreaSqFt}
                  onChange={(e) => setRoomAreaSqFt(Number(e.target.value))}
                  className="mt-1.5 w-full accent-emerald-400"
                />
              </div>

              <div>
                <div className="flex justify-between">
                  <label htmlFor="cadr-height-slider">Ceiling Height</label>
                  <span className="font-bold text-emerald-300">{ceilingHeightFt} ft</span>
                </div>
                <input
                  id="cadr-height-slider"
                  type="range"
                  min={8}
                  max={14}
                  step={0.5}
                  value={ceilingHeightFt}
                  onChange={(e) => setCeilingHeightFt(Number(e.target.value))}
                  className="mt-1.5 w-full accent-emerald-400"
                />
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-white/10 p-4">
              <p className="text-[11px] uppercase tracking-wider text-emerald-200">
                Recommended Purifier CADR
              </p>
              <p className="mt-1 text-3xl font-extrabold text-white">
                {recommendedCadr} <span className="text-sm font-normal">m3/h</span>
              </p>
              <p className="mt-2 text-[11px] text-emerald-100">
                Look for <strong>True HEPA H13</strong> + activated carbon pellet filter. Avoid
                built-in ionizers/ozone generators.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 text-xs text-slate-800 shadow-sm space-y-2.5">
            <p className="font-bold text-slate-900">
              Daily PM2.5 Exposure Estimator (EPA Dosing Math)
            </p>
            <div className="flex flex-wrap gap-3">
              <label className="inline-flex items-center gap-1.5 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={usePurifierSim}
                  onChange={(e) => setUsePurifierSim(e.target.checked)}
                  className="h-4 w-4 accent-emerald-700"
                />
                HEPA / DIY MERV-13 Box
              </label>
              <label className="inline-flex items-center gap-1.5 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={useN95Sim}
                  onChange={(e) => setUseN95Sim(e.target.checked)}
                  className="h-4 w-4 accent-emerald-700"
                />
                Fitted N95 Outdoors
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 border border-slate-200/70">
              <div>
                <p className="text-[11px] text-slate-600">Unmitigated Baseline</p>
                <p className="text-base font-bold text-rose-800">
                  {exposureSim.baselineInhaledUgPerDay} ug/day
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-600">With Protection (-{exposureSim.reductionPct}%)</p>
                <p className="text-base font-bold text-emerald-800">
                  {exposureSim.mitigatedInhaledUgPerDay} ug/day
                </p>
              </div>
            </div>
            <p className="text-[11px] text-slate-600">{exposureSim.formulaSummary}</p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950">
            <p className="font-bold">Low-Cost Alternative: DIY Corsi-Rosenthal Box</p>
            <p className="mt-1 leading-relaxed text-emerald-900">
              For budget-constrained households, taping 4 MERV-13 pleated filters to a standard box
              fan creates high-flow particulate filtration (~260+ CFM CADR) at a fraction of
              commercial HEPA cost. Never leave unguarded fans near small children.
            </p>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
            <p className="flex items-center gap-1.5 font-bold">
              <AlertTriangle className="h-4 w-4 text-amber-700" aria-hidden="true" />
              Zero Indoor Smoke Checklist
            </p>
            <ul className="mt-2 space-y-1">
              <li>• No indoor tobacco smoking or vaping</li>
              <li>• Avoid daily agarbatti, dhoop, and mosquito coils</li>
              <li>• Always switch on kitchen chimney before frying</li>
              <li>• Wet-mop instead of dry sweeping dust</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
