import {
  calculateCpcbAqi,
  computeInversionRisk,
  formatWindDirection,
  getCpcbStyle,
} from "@/lib/cpcb-aqi";
import type {
  AirQualitySnapshot,
  CommunityChallenge,
  CommunityGroup,
  DailyTrendPoint,
  HourlyForecastPoint,
  IndoorRoomType,
  LocationOption,
  PollutantReadings,
  SustainableAlternative,
  UserLifestyleProfile,
} from "@/types/airaware";

export const DEMO_LOCATIONS: LocationOption[] = [
  {
    id: "delhi-ncr",
    name: "Delhi (Anand Vihar / Central)",
    city: "Delhi",
    state: "Delhi NCR",
    pinCode: "110001",
    lat: 28.6139,
    lon: 77.209,
    isDefault: true,
  },
  {
    id: "mumbai-andheri",
    name: "Mumbai (Andheri West)",
    city: "Mumbai",
    state: "Maharashtra",
    pinCode: "400053",
    lat: 19.1197,
    lon: 72.8464,
  },
  {
    id: "bengaluru-whitefield",
    name: "Bengaluru (Whitefield)",
    city: "Bengaluru",
    state: "Karnataka",
    pinCode: "560066",
    lat: 12.9698,
    lon: 77.75,
  },
  {
    id: "hyderabad-hitech",
    name: "Hyderabad (HITEC City)",
    city: "Hyderabad",
    state: "Telangana",
    pinCode: "500081",
    lat: 17.4435,
    lon: 78.3772,
  },
];

export const INDIAN_PIN_LOOKUP: Record<string, LocationOption> = {
  "110001": DEMO_LOCATIONS[0],
  "110085": {
    id: "delhi-rohini",
    name: "Delhi (Rohini Sector 11)",
    city: "Delhi",
    state: "Delhi NCR",
    pinCode: "110085",
    lat: 28.7327,
    lon: 77.1167,
  },
  "400001": {
    id: "mumbai-fort",
    name: "Mumbai (Fort / Colaba)",
    city: "Mumbai",
    state: "Maharashtra",
    pinCode: "400001",
    lat: 18.9322,
    lon: 72.8328,
  },
  "400053": DEMO_LOCATIONS[1],
  "560001": {
    id: "bengaluru-mg",
    name: "Bengaluru (MG Road)",
    city: "Bengaluru",
    state: "Karnataka",
    pinCode: "560001",
    lat: 12.9756,
    lon: 77.6066,
  },
  "560066": DEMO_LOCATIONS[2],
  "500001": {
    id: "hyderabad-abids",
    name: "Hyderabad (Abids)",
    city: "Hyderabad",
    state: "Telangana",
    pinCode: "500001",
    lat: 17.3916,
    lon: 78.4751,
  },
  "500081": DEMO_LOCATIONS[3],
  "122001": {
    id: "gurugram-dlf",
    name: "Gurugram (DLF Phase 3)",
    city: "Gurugram",
    state: "Haryana",
    pinCode: "122001",
    lat: 28.4946,
    lon: 77.0947,
  },
  "201301": {
    id: "noida-sec62",
    name: "Noida (Sector 62)",
    city: "Noida",
    state: "Uttar Pradesh",
    pinCode: "201301",
    lat: 28.6279,
    lon: 77.3649,
  },
  "411001": {
    id: "pune-camp",
    name: "Pune (Camp)",
    city: "Pune",
    state: "Maharashtra",
    pinCode: "411001",
    lat: 18.5167,
    lon: 73.8794,
  },
  "600001": {
    id: "chennai-parrys",
    name: "Chennai (George Town)",
    city: "Chennai",
    state: "Tamil Nadu",
    pinCode: "600001",
    lat: 13.0891,
    lon: 80.2836,
  },
  "700001": {
    id: "kolkata-bbd",
    name: "Kolkata (BBD Bagh)",
    city: "Kolkata",
    state: "West Bengal",
    pinCode: "700001",
    lat: 22.5726,
    lon: 88.3639,
  },
};

export const SAMPLE_PROFILES: UserLifestyleProfile[] = [
  {
    id: "persona-family",
    displayName: "Sharma Family (Young Children & Parents)",
    locationId: "delhi-ncr",
    ageGroup: "Family Household",
    occupation: "Parents with 2 school-going children",
    commuteMethod: "Public Metro / Bus",
    outdoorDurationMinutes: 45,
    householdSize: 4,
    hasChildrenOrElderly: true,
    workPreference: "Hybrid",
    hasAirPurifier: true,
    cookingFuelAndVentilation: "LPG/PNG + Exhaust Chimney",
    sustainabilityGoal: "Reduce Family Smog Exposure",
  },
  {
    id: "persona-student",
    displayName: "Aarav (College Student Commuter)",
    locationId: "mumbai-andheri",
    ageGroup: "18-25",
    occupation: "Engineering Undergraduate",
    commuteMethod: "Public Metro / Bus",
    outdoorDurationMinutes: 90,
    householdSize: 3,
    hasChildrenOrElderly: false,
    workPreference: "Outdoor",
    hasAirPurifier: false,
    cookingFuelAndVentilation: "LPG/PNG + Window Ventilation",
    sustainabilityGoal: "Lower Commute Emissions",
  },
  {
    id: "persona-office",
    displayName: "Meera (Office Employee - Private Vehicle)",
    locationId: "bengaluru-whitefield",
    ageGroup: "26-40",
    occupation: "Software Product Manager",
    commuteMethod: "Private Car (Petrol/Diesel)",
    outdoorDurationMinutes: 35,
    householdSize: 2,
    hasChildrenOrElderly: false,
    workPreference: "Indoor",
    hasAirPurifier: false,
    cookingFuelAndVentilation: "Electric Induction + Exhaust",
    sustainabilityGoal: "Lower Commute Emissions",
  },
];

interface CityBaseline {
  pm25: number;
  pm10: number;
  co: number;
  no2: number;
  so2: number;
  o3: number;
  temp: number;
  humidity: number;
  windKmh: number;
  windDeg: number;
}

const CITY_BASELINES: Record<string, CityBaseline> = {
  "delhi-ncr": {
    pm25: 138,
    pm10: 256,
    co: 1.9,
    no2: 64,
    so2: 18,
    o3: 42,
    temp: 16.5,
    humidity: 72,
    windKmh: 4.8,
    windDeg: 305,
  },
  "mumbai-andheri": {
    pm25: 68,
    pm10: 142,
    co: 1.1,
    no2: 48,
    so2: 14,
    o3: 54,
    temp: 27.4,
    humidity: 68,
    windKmh: 12.2,
    windDeg: 280,
  },
  "bengaluru-whitefield": {
    pm25: 36,
    pm10: 74,
    co: 0.7,
    no2: 29,
    so2: 9,
    o3: 48,
    temp: 23.8,
    humidity: 58,
    windKmh: 14.5,
    windDeg: 110,
  },
  "hyderabad-hitech": {
    pm25: 54,
    pm10: 112,
    co: 0.9,
    no2: 36,
    so2: 11,
    o3: 52,
    temp: 25.1,
    humidity: 52,
    windKmh: 10.6,
    windDeg: 135,
  },
};

export function buildDemoAirQualitySnapshot(
  location: LocationOption,
  reason?: string
): AirQualitySnapshot {
  const base =
    CITY_BASELINES[location.id] ??
    (location.lat > 26
      ? CITY_BASELINES["delhi-ncr"]
      : location.lon < 74
        ? CITY_BASELINES["mumbai-andheri"]
        : CITY_BASELINES["bengaluru-whitefield"]);

  const pollutants: PollutantReadings = {
    pm25: base.pm25,
    pm10: base.pm10,
    co: base.co,
    no2: base.no2,
    so2: base.so2,
    o3: base.o3,
  };

  const { aqi, category, prominentPollutant } = calculateCpcbAqi(pollutants);
  const style = getCpcbStyle(category);

  const now = new Date();
  const hourlyForecast: HourlyForecastPoint[] = Array.from({ length: 24 }, (_, idx) => {
    const dt = new Date(now.getTime() + idx * 3600 * 1000);
    const hour = dt.getHours();
    // Diurnal winter smog curve: higher overnight/early morning (05-09) & late evening (19-23), lower afternoon (13-16)
    const diurnalFactor =
      hour >= 5 && hour <= 9
        ? 1.18
        : hour >= 19 && hour <= 23
          ? 1.15
          : hour >= 13 && hour <= 16
            ? 0.78
            : 0.96;
    const hPm25 = Math.round(base.pm25 * diurnalFactor);
    const hPm10 = Math.round(base.pm10 * diurnalFactor);
    const hPollutants: PollutantReadings = {
      ...pollutants,
      pm25: hPm25,
      pm10: hPm10,
    };
    const hRes = calculateCpcbAqi(hPollutants);
    const tempSwing = hour >= 12 && hour <= 16 ? 4.5 : hour >= 2 && hour <= 6 ? -4.0 : 0;
    const windSwing = hour >= 12 && hour <= 16 ? 1.4 : 0.85;

    return {
      timeIso: dt.toISOString(),
      hourLabel: `${String(hour).padStart(2, "0")}:00`,
      aqi: hRes.aqi,
      category: hRes.category,
      pm25: hPm25,
      pm10: hPm10,
      temperatureC: Number((base.temp + tempSwing).toFixed(1)),
      humidityPct: Math.min(95, Math.max(30, Math.round(base.humidity - tempSwing * 2))),
      windSpeedKmh: Number((base.windKmh * windSwing).toFixed(1)),
    };
  });

  const dayFactors = [0.92, 0.96, 1.04, 1.12, 1.06, 0.98, 1.0];
  const sevenDayTrend: DailyTrendPoint[] = dayFactors.map((factor, idx) => {
    const dt = new Date(now.getTime() - (6 - idx) * 86400 * 1000);
    const dPm25 = Math.round(base.pm25 * factor);
    const dPm10 = Math.round(base.pm10 * factor);
    const dRes = calculateCpcbAqi({ ...pollutants, pm25: dPm25, pm10: dPm10 });
    const dMax = Math.min(500, Math.round(dRes.aqi * 1.18));
    return {
      dateIso: dt.toISOString().slice(0, 10),
      dayLabel: dt.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" }),
      aqiAvg: dRes.aqi,
      aqiMax: dMax,
      category: dRes.category,
      pm25Avg: dPm25,
      pm10Avg: dPm10,
    };
  });

  return {
    location,
    standard: "India CPCB NAQI (0-500)",
    aqi,
    category,
    prominentPollutant,
    healthGuidance: style.healthGuidance,
    pollutants,
    weather: {
      temperatureC: base.temp,
      humidityPct: base.humidity,
      windSpeedKmh: base.windKmh,
      windDirectionDeg: base.windDeg,
      windDirectionLabel: formatWindDirection(base.windDeg),
      pressureHpa: 1016,
      inversionRisk: computeInversionRisk(base.windKmh, base.humidity, base.temp),
    },
    hourlyForecast,
    sevenDayTrend,
    lastUpdatedIso: now.toISOString(),
    dataSource: "DEMO DATA (Simulated Indian Urban Baseline)",
    isDemoData: true,
    fallbackReason: reason,
  };
}

export interface IndoorRoomGuide {
  room: IndoorRoomType;
  typicalSqFt: number;
  recommendedCadrM3h: number;
  keySources: string[];
  preventionTips: string[];
  purifierPlacement: string;
  ventilationRule: string;
  maintenanceSchedule: string[];
  humidityTarget: string;
  monitoringTip: string;
}

export const INDOOR_ROOM_GUIDES: Record<IndoorRoomType, IndoorRoomGuide> = {
  Bedroom: {
    room: "Bedroom",
    typicalSqFt: 160,
    recommendedCadrM3h: 220,
    keySources: [
      "Outdoor smog infiltration through window gaps overnight",
      "Bedding dust mites, textile fibers, and pet dander",
      "Mosquito coils, scented candles, or agarbatti smoke",
    ],
    preventionTips: [
      "Seal door under-gaps with draft stoppers during Poor/Severe nights.",
      "Replace mosquito coils and incense with electric liquid vaporizers or bed nets.",
      "Wash pillow covers and bedsheets weekly in hot water (55-60 C) to reduce allergens.",
    ],
    purifierPlacement:
      "Place the HEPA H13 purifier 1-1.5 meters from the bedhead with at least 30 cm clearance on all sides; avoid corners or behind curtains.",
    ventilationRule:
      "Keep windows sealed overnight when inversion traps PM2.5. Ventilate briefly (15-20 min) only if afternoon outdoor AQI drops below 150.",
    maintenanceSchedule: [
      "Weekly: Vacuum pre-filter mesh and damp-mop floor.",
      "Every 3 months: Check HEPA filter pleat discoloration.",
      "Every 6-12 months: Replace True HEPA H13 + activated carbon cartridge.",
    ],
    humidityTarget: "40% - 55% RH (use exhaust or mild dehumidifier if damp; avoid overly dry air).",
    monitoringTip:
      "Place a laser-scattering PM2.5 + CO2 sensor at pillow height (not next to the purifier exhaust).",
  },
  "Living Room": {
    room: "Living Room",
    typicalSqFt: 320,
    recommendedCadrM3h: 400,
    keySources: [
      "Frequent main door opening bringing street dust and vehicular exhaust",
      "Indoor incense/diya smoke, tobacco smoke, and upholstery dust",
      "Cross-drafts from balconies facing busy roads",
    ],
    preventionTips: [
      "Use double-door entry mats and adopt a strict no-shoes-indoors rule.",
      "Eliminate indoor smoking and minimize incense/dhoop; use LED diyas during severe smog days.",
      "Wet-dust shelves and vacuum sofas with a HEPA-equipped vacuum instead of dry sweeping.",
    ],
    purifierPlacement:
      "Position a high-CADR purifier centrally near the main seating area or hallway entry where polluted air first enters.",
    ventilationRule:
      "Open balcony doors only during midday dispersion windows (typically 1:00 PM - 4:00 PM) if outdoor AQI is Satisfactory/Moderate.",
    maintenanceSchedule: [
      "Daily: Wet mop entry foyer.",
      "Bi-weekly: Clean purifier pre-filter and ceiling fan blades.",
      "Quarterly: Inspect window weather-stripping seals.",
    ],
    humidityTarget: "40% - 60% RH to keep suspended particles from drying and staying airborne.",
    monitoringTip:
      "Keep the monitor away from balcony doors and kitchen pass-throughs to gauge true living-zone exposure.",
  },
  Kitchen: {
    room: "Kitchen",
    typicalSqFt: 120,
    recommendedCadrM3h: 200,
    keySources: [
      "High-temperature tadka/frying generating ultrafine PM2.5 and oil aerosols",
      "NO2 and CO emissions from LPG/gas burners without exhaust",
      "Biomass or kerosene cooking (highest indoor PM2.5 hazard)",
    ],
    preventionTips: [
      "Always switch on the ducted chimney/exhaust fan 2 minutes before lighting the stove and leave it on 10 minutes after.",
      "Cover pots with lids when boiling/simmering and avoid smoking-point oil temperatures.",
      "Transition from solid fuels/kerosene to LPG/PNG or electric induction whenever feasible.",
    ],
    purifierPlacement:
      "Do NOT put a HEPA purifier directly above the stove (grease clogs fibers). Place it in the adjacent dining doorway if needed, and rely on a ducted exhaust first.",
    ventilationRule:
      "Run the exhaust fan during all cooking even when outdoor AQI is Severe; brief mechanical extraction removes extreme indoor PM2.5 spikes (>500 ug/m3).",
    maintenanceSchedule: [
      "Weekly: Degrease chimney baffle filters.",
      "Monthly: Wipe backsplash and stove hood surfaces.",
      "Every 6 months: Service exhaust ducting and check gas burner blue-flame tuning.",
    ],
    humidityTarget: "40% - 60% RH; exhaust steam promptly to prevent mold.",
    monitoringTip:
      "Observe PM2.5 spikes during frying to verify whether your chimney capture rate is adequate.",
  },
  "Children's Room": {
    room: "Children's Room",
    typicalSqFt: 150,
    recommendedCadrM3h: 240,
    keySources: [
      "Outdoor fine particulates affecting developing lungs at higher breathing rates",
      "Plush toys, carpets, and chalk/craft dust",
      "VOCs from freshly painted furniture or scented room sprays",
    ],
    preventionTips: [
      "Remove wall-to-wall carpets and wash plush toys monthly.",
      "Avoid aerosol air fresheners, scented sprays, and plug-in fragrance diffusers.",
      "Ensure low-VOC paints and seal window frames tightly before winter smog season.",
    ],
    purifierPlacement:
      "Place a quiet (<35 dB sleep mode) True HEPA H13 purifier on a stable surface away from toddler reach, with cords routed safely.",
    ventilationRule:
      "Run purifier continuously on low-medium when AQI > 200. Only cross-ventilate briefly when outdoor AQI drops below 120 and CO2 builds up.",
    maintenanceSchedule: [
      "Weekly: Damp wipe desks, bookshelves, and toy bins.",
      "Every 2 weeks: Rinse pre-filter and check child-lock setting.",
      "Every 6-8 months: Replace HEPA + carbon filters ahead of November smog peak.",
    ],
    humidityTarget: "45% - 55% RH for comfortable pediatric airway hydration.",
    monitoringTip:
      "Track both PM2.5 (<25 ug/m3 target indoors) and CO2 (<1000 ppm) if windows remain closed for study/sleep.",
  },
  "Office & Study Room": {
    room: "Office & Study Room",
    typicalSqFt: 140,
    recommendedCadrM3h: 200,
    keySources: [
      "CO2 accumulation during long closed-door work/study calls causing drowsiness",
      "Laser printer ozone/ultrafine toner particles",
      "Paper clutter trapping settled dust",
    ],
    preventionTips: [
      "Move laser printers to a ventilated utility corridor rather than next to your desk.",
      "Store books/files in closed cabinets to minimize dust reservoirs.",
      "Take 5-minute cross-ventilation breaks during midday lower-AQI windows to flush CO2.",
    ],
    purifierPlacement:
      "Position near the desk intake zone or beside the door/window wall; keep noise under 40 dB for calls.",
    ventilationRule:
      "If outdoor AQI > 250 and CO2 exceeds 1200 ppm, crack a window for just 5 minutes while running HEPA on Turbo to reset CO2 without letting PM2.5 stay elevated.",
    maintenanceSchedule: [
      "Weekly: Microfiber damp-wipe desk electronics and keyboard.",
      "Monthly: Vacuum chair fabric and clean AC split filters.",
      "Every 6-9 months: Replace purifier carbon/HEPA stage.",
    ],
    humidityTarget: "40% - 55% RH to protect electronics and prevent dry eyes.",
    monitoringTip:
      "A desktop CO2 + PM2.5 monitor helps balance closed-window smog protection with cognitive alertness.",
  },
};

export const SUSTAINABLE_ALTERNATIVES: SustainableAlternative[] = [
  {
    id: "alt-commute-transit",
    category: "Transport",
    originalActivity: "Daily solo private petrol/diesel car commute (20 km/day)",
    recommendedAlternative: "Metro rail, electric city bus, or 3-person carpool",
    estimatedEmissionsReduction: "~2.8 - 3.6 kg CO2/day (~750 kg/year)",
    costComparison: "Saves INR 3,500 - 6,000/month on fuel & parking",
    convenienceRating: 4,
    longTermBenefit:
      "Lowers urban NOx/PM tailpipe density along arterial corridors and cuts household transport spend.",
    measurementNote: "Estimated Impact (IPCC/DEFRA Factors)",
  },
  {
    id: "alt-short-trip",
    category: "Transport",
    originalActivity: "Short-distance car or scooter errands (<2.5 km)",
    recommendedAlternative: "Walking or cycling (ONLY when local CPCB AQI <= 100)",
    estimatedEmissionsReduction: "~0.4 - 0.6 kg CO2 per round trip",
    costComparison: "Zero fuel cost; improves cardiovascular health in clean air",
    convenienceRating: 4,
    longTermBenefit:
      "Avoids cold-start engine emissions (which release disproportionately high unburnt hydrocarbons & PM).",
    isAqiConditional: true,
    safeMaxAqi: 100,
    measurementNote: "Estimated Impact (IPCC/DEFRA Factors)",
  },
  {
    id: "alt-dg-backup",
    category: "Energy",
    originalActivity: "Diesel generator (DG) power backup during outages",
    recommendedAlternative: "LiFePO4 battery inverter or rooftop solar + battery storage",
    estimatedEmissionsReduction: "~1.8 - 2.6 kg CO2 per kWh replaced + eliminates local diesel soot",
    costComparison: "Higher upfront setup; 60-75% lower operating cost over 5 years",
    convenienceRating: 5,
    longTermBenefit:
      "Eliminates ground-level diesel particulate plumes and noise inside residential societies.",
    measurementNote: "Estimated Impact (IPCC/DEFRA Factors)",
  },
  {
    id: "alt-waste-burning",
    category: "Waste",
    originalActivity: "Open burning of dry leaves, garden trimmings, or plastic waste",
    recommendedAlternative: "Society leaf composting pit + authorized municipal dry-waste collection",
    estimatedEmissionsReduction: "Avoids toxic dioxins, black carbon & ~1.5 kg CO2e per kg waste",
    costComparison: "Minimal / community-shared bin cost; avoids municipal fines",
    convenienceRating: 4,
    longTermBenefit:
      "Directly eliminates hyper-local evening smoke spikes that severely affect neighbors with asthma.",
    measurementNote: "Estimated Impact (IPCC/DEFRA Factors)",
  },
  {
    id: "alt-cooking-fuel",
    category: "Cooking",
    originalActivity: "High-emission cooking fuel (firewood, coal, cow-dung, or kerosene)",
    recommendedAlternative: "LPG / Piped Natural Gas (PNG) or solar-backed electric induction",
    estimatedEmissionsReduction: "Cuts indoor PM2.5 exposure by 70-90% & lowers black carbon",
    costComparison: "Predictable monthly utility; induction reduces kitchen heat waste",
    convenienceRating: 5,
    longTermBenefit:
      "Protects primary cooks and young children from chronic household air pollution.",
    measurementNote: "Estimated Impact (IPCC/DEFRA Factors)",
  },
  {
    id: "alt-deliveries",
    category: "Consumption",
    originalActivity: "Daily single-item express last-mile deliveries",
    recommendedAlternative: "Consolidated weekly grocery & parcel delivery slots",
    estimatedEmissionsReduction: "~0.3 - 0.5 kg CO2/week from reduced two-wheeler trips",
    costComparison: "Saves delivery/platform convenience fees (INR 300-800/month)",
    convenienceRating: 4,
    longTermBenefit:
      "Reduces neighborhood two-wheeler congestion and repetitive cold-start traffic.",
    measurementNote: "Estimated Impact (IPCC/DEFRA Factors)",
  },
];

export const INITIAL_COMMUNITY_GROUPS: CommunityGroup[] = [
  {
    id: "grp-rohini",
    name: "Rohini Sector 11 Clean Air Collective",
    city: "Delhi",
    pinCode: "110085",
    memberCount: 142,
    collectiveCo2AvoidedKg: 1840,
    avgNeighborhoodAqi: 268,
    joined: true,
  },
  {
    id: "grp-andheri",
    name: "Andheri West Metro Commuters",
    city: "Mumbai",
    pinCode: "400053",
    memberCount: 98,
    collectiveCo2AvoidedKg: 1320,
    avgNeighborhoodAqi: 134,
    joined: false,
  },
  {
    id: "grp-whitefield",
    name: "Whitefield Carpool & Canopy Circle",
    city: "Bengaluru",
    pinCode: "560066",
    memberCount: 215,
    collectiveCo2AvoidedKg: 2910,
    avgNeighborhoodAqi: 74,
    joined: false,
  },
];

export const INITIAL_COMMUNITY_CHALLENGES: CommunityChallenge[] = [
  {
    id: "chl-transit-3",
    title: "Use public transport for 3 days",
    description:
      "Swap private car or solo two-wheeler commutes for Metro, bus, or verified carpool 3 days this week.",
    category: "Transport",
    targetCount: 3,
    unit: "days",
    progress: 1,
    participants: 318,
    badgeName: "Metro Mover",
    joined: true,
  },
  {
    id: "chl-trips-week",
    title: "Reduce unnecessary vehicle trips this week",
    description:
      "Consolidate errands and deliveries to eliminate at least 4 short motorized trips.",
    category: "No-Idling",
    targetCount: 4,
    unit: "trips avoided",
    progress: 2,
    participants: 204,
    badgeName: "Zero-Idling Ally",
    joined: true,
  },
  {
    id: "chl-energy-5",
    title: "Complete 5 indoor energy-saving activities",
    description:
      "Shift heavy appliances off peak diesel-backup hours, clean AC/purifier filters, and reduce standby load.",
    category: "Energy",
    targetCount: 5,
    unit: "actions",
    progress: 2,
    participants: 276,
    badgeName: "Clean Watt Champion",
    joined: false,
  },
  {
    id: "chl-leaf-compost",
    title: "No-Burn & Green Canopy Pledge",
    description:
      "Ensure zero dry-leaf burning in your RWA/campus and water or protect 2 neighborhood street trees.",
    category: "Green Space",
    targetCount: 2,
    unit: "actions",
    progress: 0,
    participants: 159,
    badgeName: "Canopy Guardian",
    joined: false,
  },
  {
    id: "chl-cleanup-lane",
    title: "Neighborhood Dust & Litter Cleanup Event",
    description:
      "Participate in 1 weekend society cleanup & damp-sweeping drive to reduce roadside PM10 dust resuspension.",
    category: "Cleanup",
    targetCount: 1,
    unit: "events",
    progress: 0,
    participants: 112,
    badgeName: "Dust-Free Steward",
    joined: false,
  },
];

export interface EducationTopic {
  id: string;
  title: string;
  subtitle: string;
  keyTakeaway: string;
  diagramType: "cpcb-scale" | "pm-size" | "inversion" | "indoor-outdoor" | "standard";
  bullets: string[];
}

export const EDUCATION_TOPICS: EducationTopic[] = [
  {
    id: "edu-aqi",
    title: "What is India's CPCB AQI?",
    subtitle: "How 6 pollutants map to a 0-500 health communication index",
    keyTakeaway:
      "CPCB National Air Quality Index (NAQI) reports the highest sub-index among PM2.5, PM10, NO2, SO2, CO, and O3—not an average.",
    diagramType: "cpcb-scale",
    bullets: [
      "Good (0-50) & Satisfactory (51-100): Minimal health impact for most residents.",
      "Moderate (101-200) & Poor (201-300): Sensitive groups and eventually general public experience breathing discomfort.",
      "Very Poor (301-400) & Severe (401-500): Respiratory illness risk escalates; outdoor exertion must stop.",
      "Note: CPCB NAQI breakpoints differ from US EPA AQI—always verify which scale a chart displays.",
    ],
  },
  {
    id: "edu-pm",
    title: "PM2.5 vs PM10: Why Size Matters",
    subtitle: "Comparing inhalable coarse dust to bloodstream-crossing fine particles",
    keyTakeaway:
      "PM10 (<10 microns) irritates the nose and upper throat; PM2.5 (<2.5 microns) bypasses upper defenses to lodge deep in lung alveoli.",
    diagramType: "pm-size",
    bullets: [
      "Human hair is ~50-70 microns wide; PM2.5 is roughly 20-30 times thinner.",
      "PM10 sources: Road dust resuspension, construction debris, pollen, unpaved shoulders.",
      "PM2.5 sources: Vehicle exhaust, crop residue & biomass burning, industrial combustion, secondary nitrates/sulfates.",
      "Cloth masks block coarse dust (PM10) poorly and cannot seal against PM2.5—certified N95/FFP2 respirators filter >=95% when fitted tightly.",
    ],
  },
  {
    id: "edu-inversion",
    title: "Winter Smog & Temperature Inversion",
    subtitle: "Why air quality spikes sharply on calm November-January mornings",
    keyTakeaway:
      "Normally warm surface air rises and disperses pollutants. During winter inversion, a warm lid traps cold polluted air near street level.",
    diagramType: "inversion",
    bullets: [
      "Clear winter nights cool the ground rapidly, creating a cold dense layer near roads and rooftops.",
      "Warm air sitting above acts like a ceiling lid, halting vertical mixing.",
      "Low wind speeds (<6 km/h) and high humidity cause smoke and moisture to combine into persistent winter smog.",
      "Afternoon sunlight warms the surface around 1:00-4:00 PM, weakening inversion and briefly improving dispersion.",
    ],
  },
  {
    id: "edu-indoor",
    title: "Indoor vs Outdoor Air Pollution",
    subtitle: "Why closing windows helps against smog—and what builds up inside",
    keyTakeaway:
      "Outdoor PM2.5 leaks indoors through gaps, while cooking tadka, incense, and exhaled CO2 create indoor spikes that require smart timing.",
    diagramType: "indoor-outdoor",
    bullets: [
      "Without filtration, indoor PM2.5 can still reach 50-70% of outdoor levels.",
      "Frying or gas cooking without a chimney can spike kitchen PM2.5 above 400 ug/m3 even when outdoor air is clean.",
      "Ordinary houseplants do NOT meaningfully remove dangerous PM2.5 levels in real rooms—use True HEPA H13 filtration and source control.",
      "Ventilate strategically when outdoor AQI dips, or run HEPA purifiers with sealed gaps during Severe episodes.",
    ],
  },
  {
    id: "edu-health",
    title: "Health Effects Across Age Groups",
    subtitle: "Why children, pregnant women, and seniors face higher vulnerability",
    keyTakeaway:
      "Children breathe faster per kg of body weight and absorb air closer to tailpipe height; seniors face higher cardiovascular strain.",
    diagramType: "standard",
    bullets: [
      "Short-term exposure triggers coughing, wheezing, eye irritation, and asthma flare-ups.",
      "Long-term elevated PM2.5 raises risks of chronic bronchitis, hypertension, and reduced lung capacity.",
      "Avoid strenuous outdoor cardio when AQI > 200 because deep mouth-breathing increases total particulate dose 5-10x.",
    ],
  },
  {
    id: "edu-transport",
    title: "Sustainable Mobility & Household Action",
    subtitle: "Distinguishing global CO2 reduction from local PM2.5 exposure",
    keyTakeaway:
      "Switching from private cars to Metro/EVs cuts CO2 and urban NOx/PM emissions, though neighborhood AQI improves only with collective scale.",
    diagramType: "standard",
    bullets: [
      "CO2 warms the global climate over decades; PM2.5 harms lungs immediately on inhalation.",
      "Anti-idling at traffic lights, regular PUC/tire checks, and consolidated deliveries lower street-level tailpipe plumes.",
      "Eliminating open leaf/trash burning and diesel generators gives the fastest neighborhood-level smoke relief.",
    ],
  },
];
