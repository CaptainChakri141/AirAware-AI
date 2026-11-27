export type CpcbCategory =
  | "Good"
  | "Satisfactory"
  | "Moderate"
  | "Poor"
  | "Very Poor"
  | "Severe";

export type RiskLevel = "Low" | "Moderate" | "Elevated" | "High" | "Severe";

export type PriorityLevel = "High" | "Medium" | "Low";

export type TimeOfDay = "Morning" | "Afternoon" | "Evening" | "Nighttime";

export type NavSection =
  | "overview"
  | "air-quality"
  | "routine"
  | "indoor"
  | "choices"
  | "impact"
  | "community"
  | "learn"
  | "airbuddy"
  | "settings";

export interface LocationOption {
  id: string;
  name: string;
  city: string;
  state?: string;
  pinCode?: string;
  lat: number;
  lon: number;
  isDefault?: boolean;
}

export interface PollutantReadings {
  pm25: number; // ug/m3
  pm10: number; // ug/m3
  co: number | null; // mg/m3 (CPCB CO is mg/m3; Open-Meteo returns ug/m3 -> divide by 1000)
  no2: number | null; // ug/m3
  so2: number | null; // ug/m3
  o3: number | null; // ug/m3
}

export interface WeatherReadings {
  temperatureC: number;
  humidityPct: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  windDirectionLabel: string;
  pressureHpa?: number;
  inversionRisk: "Low" | "Moderate" | "High";
}

export interface HourlyForecastPoint {
  timeIso: string;
  hourLabel: string;
  aqi: number;
  category: CpcbCategory;
  pm25: number;
  pm10: number;
  temperatureC: number;
  humidityPct: number;
  windSpeedKmh: number;
}

export interface DailyTrendPoint {
  dateIso: string;
  dayLabel: string;
  aqiAvg: number;
  aqiMax: number;
  category: CpcbCategory;
  pm25Avg: number;
  pm10Avg: number;
}

export interface AirQualitySnapshot {
  location: LocationOption;
  standard: "India CPCB NAQI (0-500)";
  aqi: number;
  category: CpcbCategory;
  prominentPollutant: string;
  healthGuidance: string;
  pollutants: PollutantReadings;
  weather: WeatherReadings;
  hourlyForecast: HourlyForecastPoint[];
  sevenDayTrend: DailyTrendPoint[];
  lastUpdatedIso: string;
  dataSource: string;
  isDemoData: boolean;
  fallbackReason?: string;
}

export interface UserLifestyleProfile {
  id: string;
  displayName: string;
  locationId: string;
  ageGroup: "18-25" | "26-40" | "41-60" | "60+" | "Family Household";
  occupation: string;
  commuteMethod:
    | "Private Car (Petrol/Diesel)"
    | "Two-Wheeler"
    | "Public Metro / Bus"
    | "Carpooling"
    | "Walking / Cycling"
    | "Remote / Work From Home";
  outdoorDurationMinutes: number;
  householdSize: number;
  hasChildrenOrElderly: boolean;
  workPreference: "Indoor" | "Outdoor" | "Hybrid";
  hasAirPurifier: boolean;
  cookingFuelAndVentilation:
    | "LPG/PNG + Exhaust Chimney"
    | "LPG/PNG + Window Ventilation"
    | "Electric Induction + Exhaust"
    | "Mixed / Limited Ventilation"
    | "Solid Biomass / Kerosene";
  sustainabilityGoal:
    | "Reduce Family Smog Exposure"
    | "Lower Commute Emissions"
    | "Clean Indoor Air"
    | "Zero-Waste & Energy Savings";
}

export interface RecommendationItem {
  id: string;
  action: string;
  reason: string;
  expected_benefit: string;
  estimated_cost: string;
  priority: PriorityLevel;
  environmental_impact: string;
  safety_limitations: string;
  time: TimeOfDay;
}

export interface StructuredAiResponse {
  aqi_status: CpcbCategory;
  risk_level: RiskLevel;
  summary: string;
  recommendations: RecommendationItem[];
  indoor_tips: string[];
  sustainable_alternatives: string[];
  safety_notes: string[];
  engine: "gemini" | "rule-based";
  data_notice: string;
  generated_at: string;
}

export interface RoutineActivity {
  id: string;
  timeSlot: string;
  title: string;
  description: string;
  aqiAtSlot: number;
  categoryAtSlot: CpcbCategory;
  previousHabit: string;
  exposureReductionNote: string;
  completed: boolean;
  tag: "Exercise" | "Commute" | "Indoor" | "Ventilation" | "Family";
}

export interface DailyRoutinePlan {
  id: string;
  dateLabel: string;
  locationName: string;
  profileName: string;
  activities: RoutineActivity[];
  savedAtIso?: string;
  engine: "gemini" | "rule-based";
}

export type IndoorRoomType =
  | "Bedroom"
  | "Living Room"
  | "Kitchen"
  | "Children's Room"
  | "Office & Study Room";

export interface SustainableAlternative {
  id: string;
  category: "Transport" | "Energy" | "Waste" | "Cooking" | "Consumption";
  originalActivity: string;
  recommendedAlternative: string;
  estimatedEmissionsReduction: string;
  costComparison: string;
  convenienceRating: number; // 1 to 5
  longTermBenefit: string;
  isAqiConditional?: boolean;
  safeMaxAqi?: number;
  measurementNote: "Estimated Impact (IPCC/DEFRA Factors)";
}

export interface ImpactEntry {
  id: string;
  dateIso: string;
  activityType:
    | "Public Transport"
    | "Carpooling"
    | "Walking/Cycling"
    | "Energy Saving"
    | "Clean Cooking/No Burning";
  description: string;
  distanceKm: number;
  passengers: number;
  energyKwhSaved: number;
  co2AvoidedKg: number;
  vehicleKmAvoided: number;
}

export interface CommunityGroup {
  id: string;
  name: string;
  city: string;
  pinCode: string;
  memberCount: number;
  collectiveCo2AvoidedKg: number;
  avgNeighborhoodAqi: number;
  joined: boolean;
}

export interface CommunityChallenge {
  id: string;
  title: string;
  description: string;
  category: "Transport" | "No-Idling" | "Energy" | "Green Space" | "Cleanup";
  targetCount: number;
  unit: string;
  progress: number;
  participants: number;
  badgeName: string;
  joined: boolean;
}

export interface SmartAlert {
  id: string;
  severity: "critical" | "warning" | "info";
  type:
    | "severe_aqi"
    | "rapid_spike"
    | "unsafe_exercise"
    | "poor_forecast"
    | "ventilation_change"
    | "inversion_weather";
  title: string;
  message: string;
  actionText: string;
  timestampIso: string;
  dismissed?: boolean;
}

export interface AlertPreferences {
  severeAqiAlert: boolean;
  rapidSpikeAlert: boolean;
  exerciseAdvisory: boolean;
  ventilationAdvisor: boolean;
  inversionWeatherAlert: boolean;
  aqiThreshold: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestampIso: string;
  engine?: "gemini" | "rule-based";
  aqiUsed?: number;
  isDemoData?: boolean;
}
