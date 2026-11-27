import { z } from "zod";

const CpcbCategorySchema = z.enum([
  "Good",
  "Satisfactory",
  "Moderate",
  "Poor",
  "Very Poor",
  "Severe",
]);

export const HourlyForecastPointSchema = z.object({
  timeIso: z.string().max(64),
  hourLabel: z.string().max(16),
  aqi: z.number().min(0).max(500),
  category: CpcbCategorySchema,
  pm25: z.number().min(0).max(2000),
  pm10: z.number().min(0).max(3000),
  temperatureC: z.number().min(-60).max(65),
  humidityPct: z.number().min(0).max(100),
  windSpeedKmh: z.number().min(0).max(300),
});

export const DailyTrendPointSchema = z.object({
  dateIso: z.string().max(32),
  dayLabel: z.string().max(32),
  aqiAvg: z.number().min(0).max(500),
  aqiMax: z.number().min(0).max(500),
  category: CpcbCategorySchema,
  pm25Avg: z.number().min(0).max(2000),
  pm10Avg: z.number().min(0).max(3000),
});

export const LifestyleProfileSchema = z.object({
  id: z.string().min(1).max(64),
  displayName: z.string().min(1).max(120),
  locationId: z.string().min(1).max(64),
  ageGroup: z.enum(["18-25", "26-40", "41-60", "60+", "Family Household"]),
  occupation: z.string().min(1).max(120),
  commuteMethod: z.enum([
    "Private Car (Petrol/Diesel)",
    "Two-Wheeler",
    "Public Metro / Bus",
    "Carpooling",
    "Walking / Cycling",
    "Remote / Work From Home",
  ]),
  outdoorDurationMinutes: z.number().min(0).max(720),
  householdSize: z.number().int().min(1).max(20),
  hasChildrenOrElderly: z.boolean(),
  workPreference: z.enum(["Indoor", "Outdoor", "Hybrid"]),
  hasAirPurifier: z.boolean(),
  cookingFuelAndVentilation: z.enum([
    "LPG/PNG + Exhaust Chimney",
    "LPG/PNG + Window Ventilation",
    "Electric Induction + Exhaust",
    "Mixed / Limited Ventilation",
    "Solid Biomass / Kerosene",
  ]),
  sustainabilityGoal: z.enum([
    "Reduce Family Smog Exposure",
    "Lower Commute Emissions",
    "Clean Indoor Air",
    "Zero-Waste & Energy Savings",
  ]),
});

export const SnapshotPayloadSchema = z.object({
  location: z.object({
    id: z.string().min(1).max(64),
    name: z.string().min(1).max(160),
    city: z.string().min(1).max(100),
    state: z.string().max(100).optional(),
    pinCode: z.string().max(16).optional(),
    lat: z.number().min(-90).max(90),
    lon: z.number().min(-180).max(180),
  }),
  standard: z.literal("India CPCB NAQI (0-500)"),
  aqi: z.number().min(0).max(500),
  category: CpcbCategorySchema,
  prominentPollutant: z.string().max(32),
  healthGuidance: z.string().max(500),
  pollutants: z.object({
    pm25: z.number().min(0).max(2000),
    pm10: z.number().min(0).max(3000),
    co: z.number().min(0).max(200).nullable(),
    no2: z.number().min(0).max(2000).nullable(),
    so2: z.number().min(0).max(3000).nullable(),
    o3: z.number().min(0).max(2000).nullable(),
  }),
  weather: z.object({
    temperatureC: z.number().min(-60).max(65),
    humidityPct: z.number().min(0).max(100),
    windSpeedKmh: z.number().min(0).max(300),
    windDirectionDeg: z.number().min(0).max(360),
    windDirectionLabel: z.string().max(8),
    pressureHpa: z.number().min(500).max(1200).optional(),
    inversionRisk: z.enum(["Low", "Moderate", "High"]),
  }),
  hourlyForecast: z.array(HourlyForecastPointSchema).max(48),
  sevenDayTrend: z.array(DailyTrendPointSchema).max(14),
  lastUpdatedIso: z.string().max(64),
  dataSource: z.string().max(180),
  isDemoData: z.boolean(),
  fallbackReason: z.string().max(300).optional(),
});

export const LocationSearchQuerySchema = z.object({
  q: z.string().trim().max(100).default(""),
});
