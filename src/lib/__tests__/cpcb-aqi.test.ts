import { describe, expect, it } from "vitest";
import {
  buildRuleBasedRecommendations,
  buildRuleBasedRoutine,
  generateAirBuddyReply,
} from "@/lib/ai-engine";
import {
  calculateCpcbAqi,
  calculateSubIndex,
  computeInversionRisk,
  formatWindDirection,
  getCpcbCategory,
} from "@/lib/cpcb-aqi";
import { buildDemoAirQualitySnapshot, DEMO_LOCATIONS, SAMPLE_PROFILES } from "@/lib/demo-data";
import { deriveSmartAlerts } from "@/lib/environmental-service";
import { calculateDailyPm25Exposure } from "@/lib/exposure-calculator";
import { calculateEnergyImpact, calculateTripImpact } from "@/lib/impact-calculator";

describe("India CPCB NAQI calculator", () => {
  it("maps all 6 official CPCB categories accurately", () => {
    expect(getCpcbCategory(35)).toBe("Good");
    expect(getCpcbCategory(85)).toBe("Satisfactory");
    expect(getCpcbCategory(160)).toBe("Moderate");
    expect(getCpcbCategory(280)).toBe("Poor");
    expect(getCpcbCategory(355)).toBe("Very Poor");
    expect(getCpcbCategory(440)).toBe("Severe");
  });

  it("computes sub-indices accurately across all 6 CPCB pollutants", () => {
    expect(calculateSubIndex("pm25", 30)).toBe(50);
    expect(calculateSubIndex("pm10", 100)).toBe(100);
    expect(calculateSubIndex("no2", 80)).toBe(100);
    expect(calculateSubIndex("so2", 40)).toBe(50);
    expect(calculateSubIndex("co", 2.0)).toBe(100);
    expect(calculateSubIndex("o3", 50)).toBe(50);
    expect(calculateSubIndex("pm25", -5)).toBeNull();
    expect(calculateSubIndex("co", null)).toBeNull();
  });

  it("identifies prominent pollutant and computes wind/inversion risk", () => {
    const res = calculateCpcbAqi({
      pm25: 138,
      pm10: 256,
      co: 1.9,
      no2: 64,
      so2: 18,
      o3: 42,
    });
    expect(res.category).toBe("Very Poor");
    expect(res.prominentPollutant).toBe("PM2.5");
    expect(res.aqi).toBeGreaterThanOrEqual(301);

    expect(formatWindDirection(0)).toBe("N");
    expect(formatWindDirection(90)).toBe("E");
    expect(computeInversionRisk(4.5, 72, 16)).toBe("High");
    expect(computeInversionRisk(18, 40, 28)).toBe("Low");
  });
});

describe("Transparent Impact & Exposure Calculators", () => {
  it("calculates 8 km Petrol Car to Public Metro trip impact", () => {
    const res = calculateTripImpact({
      distanceKm: 8,
      baselineVehicle: "Petrol Car",
      replacementMode: "Public Metro / Electric Bus",
      passengers: 1,
    });
    expect(res.co2AvoidedKg).toBe(1.2);
    expect(res.vehicleKmAvoided).toBe(8);
  });

  it("calculates carpooling occupancy vehicle-km avoided", () => {
    const res = calculateTripImpact({
      distanceKm: 12,
      baselineVehicle: "Petrol Car",
      replacementMode: "Carpooling",
      passengers: 3,
    });
    expect(res.vehicleKmAvoided).toBe(8);
    expect(res.co2AvoidedKg).toBeGreaterThan(1.5);
  });

  it("calculates energy CO2 savings using India grid factor", () => {
    const res = calculateEnergyImpact(10);
    expect(res.co2AvoidedKg).toBe(7.1);
  });

  it("estimates daily inhaled PM2.5 reduction with HEPA + N95 protection", () => {
    const res = calculateDailyPm25Exposure({
      ambientPm25UgM3: 150,
      outdoorMinutesPerDay: 60,
      hasAirPurifier: true,
      usesN95Outdoors: true,
    });
    expect(res.mitigatedInhaledUgPerDay).toBeLessThan(res.baselineInhaledUgPerDay);
    expect(res.reductionPct).toBeGreaterThanOrEqual(60);
  });
});

describe("AI Engine, Routine Builder, Alerts & AirBuddy", () => {
  it("generates structured recommendations across all 4 times of day", () => {
    const snap = buildDemoAirQualitySnapshot(DEMO_LOCATIONS[0]);
    const rec = buildRuleBasedRecommendations(snap, SAMPLE_PROFILES[0]);
    expect(rec.recommendations.length).toBeGreaterThanOrEqual(5);
    const times = new Set(rec.recommendations.map((r) => r.time));
    expect(times.has("Morning")).toBe(true);
    expect(times.has("Afternoon")).toBe(true);
    expect(times.has("Evening")).toBe(true);
    expect(times.has("Nighttime")).toBe(true);
  });

  it("builds a forecast-synced daily routine and derives smart alerts for Delhi", () => {
    const snap = buildDemoAirQualitySnapshot(DEMO_LOCATIONS[0]);
    const routine = buildRuleBasedRoutine(snap, SAMPLE_PROFILES[0]);
    expect(routine.activities.length).toBe(7);

    const alerts = deriveSmartAlerts(snap, {
      severeAqiAlert: true,
      rapidSpikeAlert: true,
      exerciseAdvisory: true,
      ventilationAdvisor: true,
      inversionWeatherAlert: true,
      aqiThreshold: 250,
    });
    expect(alerts.length).toBeGreaterThan(0);
  });

  it("answers jogging safety accurately and flags demo data when active", async () => {
    const snap = buildDemoAirQualitySnapshot(DEMO_LOCATIONS[0]);
    const { reply } = await generateAirBuddyReply(
      "Is it safe to go jogging today?",
      snap,
      SAMPLE_PROFILES[1],
      []
    );
    expect(reply).toContain("not recommended");
    expect(reply).toContain("DEMO DATA");
  });
});
