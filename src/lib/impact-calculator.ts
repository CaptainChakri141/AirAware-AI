export type VehicleBaseline =
  | "Petrol Car"
  | "Diesel Car"
  | "Two-Wheeler (Scooter/Bike)"
  | "Hybrid / CNG Car";

export type ReplacementMode =
  | "Public Metro / Electric Bus"
  | "Carpooling"
  | "Walking / Cycling";

// Transparent emission factors (kg CO2e per passenger-km, India/DEFRA averages)
export const VEHICLE_EMISSION_FACTORS_KG_PER_KM: Record<VehicleBaseline, number> = {
  "Petrol Car": 0.192,
  "Diesel Car": 0.171,
  "Two-Wheeler (Scooter/Bike)": 0.082,
  "Hybrid / CNG Car": 0.125,
};

export const REPLACEMENT_FACTORS_KG_PER_KM: Record<ReplacementMode, number> = {
  "Public Metro / Electric Bus": 0.042,
  Carpooling: 0.064, // adjusted dynamically by passenger count below
  "Walking / Cycling": 0,
};

// India CEA grid emission factor ~0.71 kg CO2/kWh
export const INDIA_GRID_KG_CO2_PER_KWH = 0.71;

export interface TripImpactInput {
  distanceKm: number;
  baselineVehicle: VehicleBaseline;
  replacementMode: ReplacementMode;
  passengers: number;
}

export function calculateTripImpact(input: TripImpactInput): {
  co2AvoidedKg: number;
  vehicleKmAvoided: number;
  baselineKg: number;
  newKg: number;
  formulaNote: string;
} {
  const distance = Math.max(0, input.distanceKm);
  const passengers = Math.max(1, Math.round(input.passengers));
  const baselineFactor = VEHICLE_EMISSION_FACTORS_KG_PER_KM[input.baselineVehicle];
  const baselineKg = distance * baselineFactor;

  let newFactor = REPLACEMENT_FACTORS_KG_PER_KM[input.replacementMode];
  if (input.replacementMode === "Carpooling") {
    newFactor = baselineFactor / passengers;
  }

  const newKg = distance * newFactor;
  const co2AvoidedKg = Number(Math.max(0, baselineKg - newKg).toFixed(2));
  const vehicleKmAvoided =
    input.replacementMode === "Carpooling"
      ? Number((distance * (1 - 1 / passengers)).toFixed(1))
      : Number(distance.toFixed(1));

  return {
    co2AvoidedKg,
    vehicleKmAvoided,
    baselineKg: Number(baselineKg.toFixed(2)),
    newKg: Number(newKg.toFixed(2)),
    formulaNote: `${distance} km x (${baselineFactor} - ${newFactor.toFixed(
      3
    )}) kg CO2/km = ${co2AvoidedKg} kg CO2 avoided`,
  };
}

export function calculateEnergyImpact(kwhSaved: number): {
  co2AvoidedKg: number;
  formulaNote: string;
} {
  const kwh = Math.max(0, kwhSaved);
  const co2AvoidedKg = Number((kwh * INDIA_GRID_KG_CO2_PER_KWH).toFixed(2));
  return {
    co2AvoidedKg,
    formulaNote: `${kwh} kWh x ${INDIA_GRID_KG_CO2_PER_KWH} kg CO2/kWh (India grid average) = ${co2AvoidedKg} kg CO2`,
  };
}
