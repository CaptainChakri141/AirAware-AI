import type { CpcbCategory, PollutantReadings, RiskLevel } from "@/types/airaware";

interface Breakpoint {
  cLow: number;
  cHigh: number;
  iLow: number;
  iHigh: number;
}

/**
 * Official India Central Pollution Control Board (CPCB) NAQI breakpoints.
 * Units:
 * - PM2.5, PM10, NO2, SO2, O3: ug/m3
 * - CO: mg/m3
 */
const CPCB_BREAKPOINTS: Record<keyof PollutantReadings, Breakpoint[]> = {
  pm25: [
    { cLow: 0, cHigh: 30, iLow: 0, iHigh: 50 },
    { cLow: 31, cHigh: 60, iLow: 51, iHigh: 100 },
    { cLow: 61, cHigh: 90, iLow: 101, iHigh: 200 },
    { cLow: 91, cHigh: 120, iLow: 201, iHigh: 300 },
    { cLow: 121, cHigh: 250, iLow: 301, iHigh: 400 },
    { cLow: 251, cHigh: 500, iLow: 401, iHigh: 500 },
  ],
  pm10: [
    { cLow: 0, cHigh: 50, iLow: 0, iHigh: 50 },
    { cLow: 51, cHigh: 100, iLow: 51, iHigh: 100 },
    { cLow: 101, cHigh: 250, iLow: 101, iHigh: 200 },
    { cLow: 251, cHigh: 350, iLow: 201, iHigh: 300 },
    { cLow: 351, cHigh: 430, iLow: 301, iHigh: 400 },
    { cLow: 431, cHigh: 600, iLow: 401, iHigh: 500 },
  ],
  no2: [
    { cLow: 0, cHigh: 40, iLow: 0, iHigh: 50 },
    { cLow: 41, cHigh: 80, iLow: 51, iHigh: 100 },
    { cLow: 81, cHigh: 180, iLow: 101, iHigh: 200 },
    { cLow: 181, cHigh: 280, iLow: 201, iHigh: 300 },
    { cLow: 281, cHigh: 400, iLow: 301, iHigh: 400 },
    { cLow: 401, cHigh: 800, iLow: 401, iHigh: 500 },
  ],
  so2: [
    { cLow: 0, cHigh: 40, iLow: 0, iHigh: 50 },
    { cLow: 41, cHigh: 80, iLow: 51, iHigh: 100 },
    { cLow: 81, cHigh: 380, iLow: 101, iHigh: 200 },
    { cLow: 381, cHigh: 800, iLow: 201, iHigh: 300 },
    { cLow: 801, cHigh: 1600, iLow: 301, iHigh: 400 },
    { cLow: 1601, cHigh: 2500, iLow: 401, iHigh: 500 },
  ],
  co: [
    { cLow: 0, cHigh: 1.0, iLow: 0, iHigh: 50 },
    { cLow: 1.1, cHigh: 2.0, iLow: 51, iHigh: 100 },
    { cLow: 2.1, cHigh: 10.0, iLow: 101, iHigh: 200 },
    { cLow: 10.1, cHigh: 17.0, iLow: 201, iHigh: 300 },
    { cLow: 17.1, cHigh: 34.0, iLow: 301, iHigh: 400 },
    { cLow: 34.1, cHigh: 50.0, iLow: 401, iHigh: 500 },
  ],
  o3: [
    { cLow: 0, cHigh: 50, iLow: 0, iHigh: 50 },
    { cLow: 51, cHigh: 100, iLow: 51, iHigh: 100 },
    { cLow: 101, cHigh: 168, iLow: 101, iHigh: 200 },
    { cLow: 169, cHigh: 208, iLow: 201, iHigh: 300 },
    { cLow: 209, cHigh: 748, iLow: 301, iHigh: 400 },
    { cLow: 749, cHigh: 1000, iLow: 401, iHigh: 500 },
  ],
};

const POLLUTANT_LABELS: Record<keyof PollutantReadings, string> = {
  pm25: "PM2.5",
  pm10: "PM10",
  no2: "NO2",
  so2: "SO2",
  co: "CO",
  o3: "O3",
};

export function calculateSubIndex(
  pollutant: keyof PollutantReadings,
  concentration: number | null
): number | null {
  if (concentration === null || Number.isNaN(concentration) || concentration < 0) {
    return null;
  }

  const table = CPCB_BREAKPOINTS[pollutant];
  const val = pollutant === "co" ? Number(concentration.toFixed(2)) : Math.round(concentration);

  for (const bp of table) {
    if (val <= bp.cHigh) {
      const clamped = Math.max(val, bp.cLow);
      const subIndex =
        ((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (clamped - bp.cLow) + bp.iLow;
      return Math.round(subIndex);
    }
  }
  return 500;
}

export function calculateCpcbAqi(readings: PollutantReadings): {
  aqi: number;
  category: CpcbCategory;
  prominentPollutant: string;
} {
  let maxSubIndex = 0;
  let prominentPollutant = "PM2.5";

  (Object.keys(CPCB_BREAKPOINTS) as (keyof PollutantReadings)[]).forEach((key) => {
    const val = readings[key];
    const sub = calculateSubIndex(key, val);
    if (sub !== null && sub >= maxSubIndex) {
      maxSubIndex = sub;
      prominentPollutant = POLLUTANT_LABELS[key];
    }
  });

  const aqi = Math.min(500, Math.max(0, maxSubIndex));
  return {
    aqi,
    category: getCpcbCategory(aqi),
    prominentPollutant,
  };
}

export function getCpcbCategory(aqi: number): CpcbCategory {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Satisfactory";
  if (aqi <= 200) return "Moderate";
  if (aqi <= 300) return "Poor";
  if (aqi <= 400) return "Very Poor";
  return "Severe";
}

export function getRiskLevelFromCategory(category: CpcbCategory): RiskLevel {
  switch (category) {
    case "Good":
      return "Low";
    case "Satisfactory":
      return "Low";
    case "Moderate":
      return "Moderate";
    case "Poor":
      return "Elevated";
    case "Very Poor":
      return "High";
    case "Severe":
      return "Severe";
  }
}

export function getCpcbStyle(category: CpcbCategory): {
  badgeBg: string;
  badgeText: string;
  border: string;
  accentHex: string;
  softBg: string;
  healthGuidance: string;
} {
  switch (category) {
    case "Good":
      return {
        badgeBg: "bg-emerald-600",
        badgeText: "text-white",
        border: "border-emerald-200",
        accentHex: "#059669",
        softBg: "bg-emerald-50",
        healthGuidance:
          "Minimal health impact. Ideal conditions for outdoor exercise, walking, and natural window ventilation.",
      };
    case "Satisfactory":
      return {
        badgeBg: "bg-lime-600",
        badgeText: "text-white",
        border: "border-lime-200",
        accentHex: "#65a30d",
        softBg: "bg-lime-50",
        healthGuidance:
          "Minor breathing discomfort possible for unusually sensitive people. Safe for general outdoor activities.",
      };
    case "Moderate":
      return {
        badgeBg: "bg-amber-500",
        badgeText: "text-slate-950",
        border: "border-amber-200",
        accentHex: "#d97706",
        softBg: "bg-amber-50",
        healthGuidance:
          "Breathing discomfort possible for people with asthma, lung or heart conditions, children, and older adults. Reduce prolonged high-intensity exertion.",
      };
    case "Poor":
      return {
        badgeBg: "bg-orange-500",
        badgeText: "text-white",
        border: "border-orange-200",
        accentHex: "#ea580c",
        softBg: "bg-orange-50",
        healthGuidance:
          "Breathing discomfort to most people on prolonged exposure. Shift strenuous workouts indoors and use a well-fitted N95/FFP2 respirator in heavy traffic.",
      };
    case "Very Poor":
      return {
        badgeBg: "bg-red-600",
        badgeText: "text-white",
        border: "border-red-200",
        accentHex: "#dc2626",
        softBg: "bg-red-50",
        healthGuidance:
          "Risk of respiratory illness on prolonged exposure. Keep windows closed during peak smog hours, run HEPA purifiers if available, and protect children and elderly.",
      };
    case "Severe":
      return {
        badgeBg: "bg-rose-900",
        badgeText: "text-white",
        border: "border-rose-300",
        accentHex: "#881337",
        softBg: "bg-rose-50",
        healthGuidance:
          "Health emergency: affects healthy people and seriously impacts vulnerable groups. Avoid all outdoor physical exertion and wear a sealed N95/FFP2 mask if travel is unavoidable.",
      };
  }
}

export function formatWindDirection(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const index = Math.round(((deg % 360) / 45)) % 8;
  return dirs[index];
}

export function computeInversionRisk(
  windSpeedKmh: number,
  humidityPct: number,
  temperatureC: number
): "Low" | "Moderate" | "High" {
  if (windSpeedKmh < 6 && (humidityPct >= 65 || temperatureC <= 18)) {
    return "High";
  }
  if (windSpeedKmh < 10 && humidityPct >= 55) {
    return "Moderate";
  }
  return "Low";
}
