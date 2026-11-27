"use client";

import { useState } from "react";
import {
  BarChart3,
  Bus,
  Calculator,
  Car,
  Info,
  Plus,
  Trash2,
  Zap,
} from "lucide-react";
import {
  calculateEnergyImpact,
  calculateTripImpact,
  type ReplacementMode,
  type VehicleBaseline,
} from "@/lib/impact-calculator";
import type { ImpactEntry } from "@/types/airaware";

interface ImpactTrackerModuleProps {
  entries: ImpactEntry[];
  communityActionsCount: number;
  sustainableAdoptedCount: number;
  onAddEntry: (entry: ImpactEntry) => void;
  onDeleteEntry: (id: string) => void;
}

export default function ImpactTrackerModule({
  entries,
  communityActionsCount,
  sustainableAdoptedCount,
  onAddEntry,
  onDeleteEntry,
}: ImpactTrackerModuleProps) {
  const [mode, setMode] = useState<"trip" | "energy">("trip");
  const [distanceKm, setDistanceKm] = useState<number>(8);
  const [baselineVehicle, setBaselineVehicle] = useState<VehicleBaseline>("Petrol Car");
  const [replacementMode, setReplacementMode] = useState<ReplacementMode>(
    "Public Metro / Electric Bus"
  );
  const [passengers, setPassengers] = useState<number>(3);
  const [energyKwh, setEnergyKwh] = useState<number>(5);
  const [lastHighlight, setLastHighlight] = useState<string | null>(null);

  const previewTrip = calculateTripImpact({
    distanceKm,
    baselineVehicle,
    replacementMode,
    passengers,
  });
  const previewEnergy = calculateEnergyImpact(energyKwh);

  const totalCo2 = Number(
    entries.reduce((acc, e) => acc + e.co2AvoidedKg, 0).toFixed(2)
  );
  const totalKmAvoided = Number(
    entries.reduce((acc, e) => acc + e.vehicleKmAvoided, 0).toFixed(1)
  );
  const publicTransitTrips = entries.filter(
    (e) => e.activityType === "Public Transport"
  ).length;
  const carpoolTrips = entries.filter((e) => e.activityType === "Carpooling").length;
  const totalEnergyKwh = Number(
    entries.reduce((acc, e) => acc + e.energyKwhSaved, 0).toFixed(1)
  );

  function handleLogAction(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "trip") {
      const activityType =
        replacementMode === "Public Metro / Electric Bus"
          ? "Public Transport"
          : replacementMode === "Carpooling"
            ? "Carpooling"
            : "Walking/Cycling";

      const entry: ImpactEntry = {
        id: `imp-${Date.now()}`,
        dateIso: new Date().toISOString(),
        activityType,
        description: `Switched ${distanceKm} km from ${baselineVehicle} to ${replacementMode}`,
        distanceKm,
        passengers: replacementMode === "Carpooling" ? passengers : 1,
        energyKwhSaved: 0,
        co2AvoidedKg: previewTrip.co2AvoidedKg,
        vehicleKmAvoided: previewTrip.vehicleKmAvoided,
      };
      onAddEntry(entry);
      setLastHighlight(
        `You chose ${replacementMode}! ${previewTrip.vehicleKmAvoided} vehicle km avoided · Estimated CO2 avoided: ${previewTrip.co2AvoidedKg} kg.`
      );
    } else {
      const entry: ImpactEntry = {
        id: `imp-${Date.now()}`,
        dateIso: new Date().toISOString(),
        activityType: "Energy Saving",
        description: `Saved ${energyKwh} kWh household electricity / DG backup`,
        distanceKm: 0,
        passengers: 1,
        energyKwhSaved: energyKwh,
        co2AvoidedKg: previewEnergy.co2AvoidedKg,
        vehicleKmAvoided: 0,
      };
      onAddEntry(entry);
      setLastHighlight(
        `Energy saving logged! ${energyKwh} kWh saved · Estimated CO2 avoided: ${previewEnergy.co2AvoidedKg} kg.`
      );
    }
  }

  return (
    <div className="space-y-6">
      {/* Scientific Distinction Banner */}
      <div className="rounded-2xl border border-sky-200 bg-sky-50/90 p-4 text-xs text-sky-950">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
          <div className="space-y-1">
            <p className="font-bold">
              Important Scientific Distinction: CO2 Reduction vs Local PM2.5 Exposure
            </p>
            <p>
              Reducing <strong>CO2</strong> lowers long-term global warming emissions, which is{" "}
              <strong>not the same as immediately reducing your personal PM2.5 exposure</strong> or
              neighborhood AQI. One trip swap avoids tailpipe emissions along the corridor, while
              measurable citywide AQI improvements require collective community scale and favorable
              atmospheric dispersion.
            </p>
          </div>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Est. CO2 Avoided</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-800">{totalCo2} kg</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Vehicle km Avoided</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{totalKmAvoided} km</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Public Transit Trips</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{publicTransitTrips}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Carpool Trips</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{carpoolTrips}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Energy Saved</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{totalEnergyKwh} kWh</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Adopted + Community</p>
          <p className="mt-1 text-2xl font-extrabold text-sky-700">
            {sustainableAdoptedCount + communityActionsCount}
          </p>
        </div>
      </div>

      {lastHighlight && (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-semibold text-emerald-950">
          {lastHighlight}
        </div>
      )}

      {/* Calculator & History */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <form
          onSubmit={handleLogAction}
          className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-emerald-700" />
              <h3 className="text-lg font-bold text-slate-900">
                Interactive Impact Calculator
              </h3>
            </div>
            <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setMode("trip")}
                className={`rounded-lg px-3 py-1 transition ${
                  mode === "trip" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
                }`}
              >
                Mobility Trip
              </button>
              <button
                type="button"
                onClick={() => setMode("energy")}
                className={`rounded-lg px-3 py-1 transition ${
                  mode === "energy" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
                }`}
              >
                Energy Saved
              </button>
            </div>
          </div>

          {mode === "trip" ? (
            <div className="space-y-3 text-xs">
              <label className="block font-semibold text-slate-700">
                Replaced Vehicle Type
                <select
                  value={baselineVehicle}
                  onChange={(e) => setBaselineVehicle(e.target.value as VehicleBaseline)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                >
                  <option value="Petrol Car">Petrol Car (0.192 kg CO2/km)</option>
                  <option value="Diesel Car">Diesel Car (0.171 kg CO2/km)</option>
                  <option value="Two-Wheeler (Scooter/Bike)">
                    Two-Wheeler (0.082 kg CO2/km)
                  </option>
                  <option value="Hybrid / CNG Car">Hybrid / CNG Car (0.125 kg CO2/km)</option>
                </select>
              </label>

              <label className="block font-semibold text-slate-700">
                Cleaner Alternative Used
                <select
                  value={replacementMode}
                  onChange={(e) => setReplacementMode(e.target.value as ReplacementMode)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                >
                  <option value="Public Metro / Electric Bus">
                    Public Metro / Electric Bus (0.042 kg CO2/pkm)
                  </option>
                  <option value="Carpooling">Carpooling (Shared vehicle occupancy)</option>
                  <option value="Walking / Cycling">Walking / Cycling (0 kg CO2/km)</option>
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block font-semibold text-slate-700">
                  Trip Distance (km)
                  <input
                    type="number"
                    min={0.5}
                    max={500}
                    step={0.5}
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(Number(e.target.value) || 0)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </label>

                {replacementMode === "Carpooling" && (
                  <label className="block font-semibold text-slate-700">
                    Total Passengers
                    <input
                      type="number"
                      min={2}
                      max={6}
                      value={passengers}
                      onChange={(e) => setPassengers(Number(e.target.value) || 2)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </label>
                )}
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200 space-y-1">
                <p className="font-bold text-emerald-900">
                  Estimated Result: {previewTrip.co2AvoidedKg} kg CO2 avoided ·{" "}
                  {previewTrip.vehicleKmAvoided} vehicle km avoided
                </p>
                <p className="text-[11px] text-slate-500">
                  Assumption formula: {previewTrip.formulaNote}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs">
              <label className="block font-semibold text-slate-700">
                Electricity / Backup Energy Saved (kWh)
                <input
                  type="number"
                  min={0.5}
                  max={200}
                  step={0.5}
                  value={energyKwh}
                  onChange={(e) => setEnergyKwh(Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
              </label>

              <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200 space-y-1">
                <p className="font-bold text-emerald-900">
                  Estimated Result: {previewEnergy.co2AvoidedKg} kg CO2 avoided
                </p>
                <p className="text-[11px] text-slate-500">
                  Assumption formula: {previewEnergy.formulaNote}
                </p>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#113C2E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <Plus className="h-4 w-4" />
            Log Action to Impact Tracker
          </button>
        </form>

        {/* Logged Activities */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-emerald-700" />
            <h3 className="text-lg font-bold text-slate-900">
              Logged Sustainable Actions ({entries.length})
            </h3>
          </div>

          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs"
              >
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 rounded-lg bg-emerald-100 p-1.5 text-emerald-800">
                    {entry.activityType === "Energy Saving" ? (
                      <Zap className="h-4 w-4" />
                    ) : entry.activityType === "Public Transport" ? (
                      <Bus className="h-4 w-4" />
                    ) : (
                      <Car className="h-4 w-4" />
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">{entry.description}</p>
                    <p className="text-slate-500">
                      Est. {entry.co2AvoidedKg} kg CO2 avoided
                      {entry.vehicleKmAvoided > 0
                        ? ` · ${entry.vehicleKmAvoided} km avoided`
                        : ""}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onDeleteEntry(entry.id)}
                  aria-label="Delete impact entry"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
