export interface ExposureSimulationInput {
  ambientPm25UgM3: number;
  outdoorMinutesPerDay: number;
  hasAirPurifier: boolean;
  usesN95Outdoors: boolean;
}

export interface ExposureSimulationResult {
  baselineInhaledUgPerDay: number;
  mitigatedInhaledUgPerDay: number;
  reductionPct: number;
  indoorConcentrationUgM3: number;
  formulaSummary: string;
}

// Reference minute ventilation rates converted to m3/hr (0.06 * L/min):
// Resting indoor ~ 8 L/min (0.48 m3/h); light/moderate outdoor activity ~ 18 L/min (1.08 m3/h)
const INDOOR_VENTILATION_M3_PER_HR = 0.48;
const OUTDOOR_VENTILATION_M3_PER_HR = 1.08;

/**
 * Estimates daily inhaled PM2.5 mass (ug/day) using EPA exposure factor
 * dosing math: Dose = Sum(C_i * VE_i * t_i * (1 - filtration_efficiency_i)).
 */
export function calculateDailyPm25Exposure(
  input: ExposureSimulationInput
): ExposureSimulationResult {
  const ambient = Math.max(0, input.ambientPm25UgM3);
  const outdoorHours = Math.min(24, Math.max(0, input.outdoorMinutesPerDay / 60));
  const indoorHours = 24 - outdoorHours;

  // Unmitigated baseline: unsealed indoor infiltration (~65% of ambient) + unprotected outdoor time
  const unmitigatedIndoorC = ambient * 0.65;
  const baselineDose =
    unmitigatedIndoorC * INDOOR_VENTILATION_M3_PER_HR * indoorHours +
    ambient * OUTDOOR_VENTILATION_M3_PER_HR * outdoorHours;

  // Mitigated scenario: HEPA H13 / Corsi-Rosenthal filtration (~75% indoor capture -> 0.22 ambient leakage)
  // plus N95/FFP2 respirator outdoors (~90% practical fit capture -> 0.10 transmission)
  const indoorFactor = input.hasAirPurifier ? 0.22 : 0.5;
  const outdoorTransmission = input.usesN95Outdoors ? 0.1 : 1.0;

  const mitigatedIndoorC = Number((ambient * indoorFactor).toFixed(1));
  const mitigatedDose =
    mitigatedIndoorC * INDOOR_VENTILATION_M3_PER_HR * indoorHours +
    ambient * OUTDOOR_VENTILATION_M3_PER_HR * outdoorHours * outdoorTransmission;

  const baselineRounded = Math.round(baselineDose);
  const mitigatedRounded = Math.round(mitigatedDose);
  const reductionPct =
    baselineRounded > 0
      ? Math.max(
          0,
          Math.min(99, Math.round(((baselineRounded - mitigatedRounded) / baselineRounded) * 100))
        )
      : 0;

  return {
    baselineInhaledUgPerDay: baselineRounded,
    mitigatedInhaledUgPerDay: mitigatedRounded,
    reductionPct,
    indoorConcentrationUgM3: mitigatedIndoorC,
    formulaSummary: `Indoor (${indoorHours.toFixed(
      1
    )}h @ ${mitigatedIndoorC} ug/m3) + Outdoor (${outdoorHours.toFixed(1)}h @ ${Math.round(
      ambient * outdoorTransmission
    )} ug/m3 effective)`,
  };
}
