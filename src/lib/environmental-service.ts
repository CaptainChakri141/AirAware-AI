import {
  calculateCpcbAqi,
  computeInversionRisk,
  formatWindDirection,
  getCpcbStyle,
} from "@/lib/cpcb-aqi";
import {
  buildDemoAirQualitySnapshot,
  DEMO_LOCATIONS,
  INDIAN_PIN_LOOKUP,
} from "@/lib/demo-data";
import { TtlCache } from "@/lib/ttl-cache";
import type {
  AirQualitySnapshot,
  AlertPreferences,
  DailyTrendPoint,
  HourlyForecastPoint,
  LocationOption,
  PollutantReadings,
  SmartAlert,
} from "@/types/airaware";

const locationCache = new TtlCache<LocationOption[]>(150);
const snapshotCache = new TtlCache<AirQualitySnapshot>(150);
const LOCATION_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const SNAPSHOT_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

export async function resolveLocationQuery(query: string): Promise<LocationOption[]> {
  const trimmed = query.trim().slice(0, 100);
  if (!trimmed) return DEMO_LOCATIONS;

  const cacheKey = trimmed.toLowerCase();
  const cached = locationCache.get(cacheKey);
  if (cached) return cached;

  // Check Indian 6-digit PIN lookup first
  const pinMatch = trimmed.match(/\b(\d{6})\b/);
  if (pinMatch && INDIAN_PIN_LOOKUP[pinMatch[1]]) {
    const pinResults = [INDIAN_PIN_LOOKUP[pinMatch[1]]];
    locationCache.set(cacheKey, pinResults, LOCATION_CACHE_TTL_MS);
    return pinResults;
  }

  // Match known Indian cities locally
  const localMatches = DEMO_LOCATIONS.filter(
    (loc) =>
      loc.name.toLowerCase().includes(cacheKey) ||
      loc.city.toLowerCase().includes(cacheKey) ||
      (loc.pinCode && loc.pinCode.includes(trimmed))
  );

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      trimmed
    )}&count=6&language=en&format=json`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4500), cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as {
        results?: Array<{
          id: number;
          name: string;
          admin1?: string;
          country?: string;
          latitude: number;
          longitude: number;
        }>;
      };
      if (json.results && json.results.length > 0) {
        const mapped = json.results.map((r) => ({
          id: `geo-${r.id}`,
          name: `${r.name}${r.admin1 ? `, ${r.admin1}` : ""}`,
          city: r.name,
          state: r.admin1 || r.country,
          lat: r.latitude,
          lon: r.longitude,
        }));
        locationCache.set(cacheKey, mapped, LOCATION_CACHE_TTL_MS);
        return mapped;
      }
    }
  } catch {
    // Fall back to local/PIN matches if geocoding fails or is offline
  }

  if (localMatches.length > 0) {
    locationCache.set(cacheKey, localMatches, LOCATION_CACHE_TTL_MS);
    return localMatches;
  }

  // If query is an unknown Indian PIN, try Nominatim India postal lookup
  if (pinMatch) {
    try {
      const nomUrl = `https://nominatim.openstreetmap.org/search?postalcode=${pinMatch[1]}&country=India&format=json&limit=3`;
      const res = await fetch(nomUrl, {
        headers: { "User-Agent": "AirAwareAI/1.0 (environmental-health-app)" },
        signal: AbortSignal.timeout(4500),
      });
      if (res.ok) {
        const data = (await res.json()) as Array<{
          place_id: number;
          display_name: string;
          lat: string;
          lon: string;
        }>;
        if (data.length > 0) {
          const pinResults = data.map((d) => ({
            id: `pin-${pinMatch[1]}-${d.place_id}`,
            name: `${d.display_name.split(",").slice(0, 2).join(", ")} (${pinMatch[1]})`,
            city: d.display_name.split(",")[0].trim(),
            pinCode: pinMatch[1],
            lat: parseFloat(d.lat),
            lon: parseFloat(d.lon),
          }));
          locationCache.set(cacheKey, pinResults, LOCATION_CACHE_TTL_MS);
          return pinResults;
        }
      }
    } catch {
      // ignore
    }
  }

  return localMatches;
}

export async function fetchAirQualitySnapshot(
  location: LocationOption,
  forceDemo = false
): Promise<AirQualitySnapshot> {
  if (forceDemo) {
    return buildDemoAirQualitySnapshot(location, "Demonstration Mode enabled by user");
  }

  const snapKey = `${location.lat.toFixed(2)},${location.lon.toFixed(2)}`;
  const cachedSnap = snapshotCache.get(snapKey);
  if (cachedSnap) {
    return {
      ...cachedSnap,
      location,
    };
  }

  try {
    const aqUrl =
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${location.lat}&longitude=${location.lon}` +
      `&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone` +
      `&hourly=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone` +
      `&past_days=6&forecast_days=2&timezone=auto`;

    const weatherUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lon}` +
      `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,surface_pressure` +
      `&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m` +
      `&past_days=6&forecast_days=2&timezone=auto`;

    const [aqRes, wRes] = await Promise.all([
      fetch(aqUrl, { signal: AbortSignal.timeout(6500), cache: "no-store" }),
      fetch(weatherUrl, { signal: AbortSignal.timeout(6500), cache: "no-store" }),
    ]);

    if (!aqRes.ok || !wRes.ok) {
      return buildDemoAirQualitySnapshot(
        location,
        `Live Open-Meteo API returned status (${aqRes.status}/${wRes.status}); showing clearly labeled DEMO DATA.`
      );
    }

    const aqJson = await aqRes.json();
    const wJson = await wRes.json();

    const curAq = aqJson.current ?? {};
    const curW = wJson.current ?? {};

    // Open-Meteo carbon_monoxide is in ug/m3; CPCB CO is mg/m3 (divide by 1000)
    const pollutants: PollutantReadings = {
      pm25: Number((curAq.pm2_5 ?? 0).toFixed(1)),
      pm10: Number((curAq.pm10 ?? 0).toFixed(1)),
      co:
        curAq.carbon_monoxide != null
          ? Number((curAq.carbon_monoxide / 1000).toFixed(2))
          : null,
      no2: curAq.nitrogen_dioxide != null ? Number(curAq.nitrogen_dioxide.toFixed(1)) : null,
      so2: curAq.sulphur_dioxide != null ? Number(curAq.sulphur_dioxide.toFixed(1)) : null,
      o3: curAq.ozone != null ? Number(curAq.ozone.toFixed(1)) : null,
    };

    const { aqi, category, prominentPollutant } = calculateCpcbAqi(pollutants);
    const style = getCpcbStyle(category);

    const tempC = Number((curW.temperature_2m ?? 22).toFixed(1));
    const humidityPct = Math.round(curW.relative_humidity_2m ?? 55);
    const windSpeedKmh = Number((curW.wind_speed_10m ?? 8).toFixed(1));
    const windDirDeg = Math.round(curW.wind_direction_10m ?? 0);

    // Build 24-hour forecast starting from current hour index
    const times: string[] = aqJson.hourly?.time ?? [];
    const nowTime = Date.now();
    let startIdx = times.findIndex((t: string) => new Date(t).getTime() >= nowTime - 3600 * 1000);
    if (startIdx < 0) startIdx = Math.max(0, times.length - 24);

    const hourlyForecast: HourlyForecastPoint[] = [];
    for (let i = startIdx; i < Math.min(startIdx + 24, times.length); i++) {
      const hPm25 = Number((aqJson.hourly?.pm2_5?.[i] ?? pollutants.pm25).toFixed(1));
      const hPm10 = Number((aqJson.hourly?.pm10?.[i] ?? pollutants.pm10).toFixed(1));
      const hPollutants: PollutantReadings = {
        pm25: hPm25,
        pm10: hPm10,
        co:
          aqJson.hourly?.carbon_monoxide?.[i] != null
            ? Number((aqJson.hourly.carbon_monoxide[i] / 1000).toFixed(2))
            : pollutants.co,
        no2: aqJson.hourly?.nitrogen_dioxide?.[i] ?? pollutants.no2,
        so2: aqJson.hourly?.sulphur_dioxide?.[i] ?? pollutants.so2,
        o3: aqJson.hourly?.ozone?.[i] ?? pollutants.o3,
      };
      const hRes = calculateCpcbAqi(hPollutants);
      const dt = new Date(times[i]);
      hourlyForecast.push({
        timeIso: times[i],
        hourLabel: `${String(dt.getHours()).padStart(2, "0")}:00`,
        aqi: hRes.aqi,
        category: hRes.category,
        pm25: hPm25,
        pm10: hPm10,
        temperatureC: Number((wJson.hourly?.temperature_2m?.[i] ?? tempC).toFixed(1)),
        humidityPct: Math.round(wJson.hourly?.relative_humidity_2m?.[i] ?? humidityPct),
        windSpeedKmh: Number((wJson.hourly?.wind_speed_10m?.[i] ?? windSpeedKmh).toFixed(1)),
      });
    }

    // Build 7-day trend grouped by date
    const dayBuckets = new Map<
      string,
      { aqis: number[]; pm25s: number[]; pm10s: number[] }
    >();
    for (let i = 0; i < times.length; i++) {
      const dateIso = times[i].slice(0, 10);
      if (dateIso > new Date().toISOString().slice(0, 10)) continue;
      const b = dayBuckets.get(dateIso) ?? { aqis: [], pm25s: [], pm10s: [] };
      const dPm25 = aqJson.hourly?.pm2_5?.[i];
      const dPm10 = aqJson.hourly?.pm10?.[i];
      if (dPm25 != null && dPm10 != null) {
        const res = calculateCpcbAqi({
          pm25: dPm25,
          pm10: dPm10,
          co: null,
          no2: null,
          so2: null,
          o3: null,
        });
        b.aqis.push(res.aqi);
        b.pm25s.push(dPm25);
        b.pm10s.push(dPm10);
        dayBuckets.set(dateIso, b);
      }
    }

    const sevenDayTrend: DailyTrendPoint[] = Array.from(dayBuckets.entries())
      .slice(-7)
      .map(([dateIso, b]) => {
        const avgAqi = Math.round(b.aqis.reduce((s, v) => s + v, 0) / b.aqis.length);
        const maxAqi = Math.max(...b.aqis);
        const avgPm25 = Math.round(b.pm25s.reduce((s, v) => s + v, 0) / b.pm25s.length);
        const avgPm10 = Math.round(b.pm10s.reduce((s, v) => s + v, 0) / b.pm10s.length);
        const res = calculateCpcbAqi({
          pm25: avgPm25,
          pm10: avgPm10,
          co: null,
          no2: null,
          so2: null,
          o3: null,
        });
        const dt = new Date(`${dateIso}T12:00:00`);
        return {
          dateIso,
          dayLabel: dt.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" }),
          aqiAvg: avgAqi,
          aqiMax: maxAqi,
          category: res.category,
          pm25Avg: avgPm25,
          pm10Avg: avgPm10,
        };
      });

    const liveSnapshot: AirQualitySnapshot = {
      location,
      standard: "India CPCB NAQI (0-500)",
      aqi,
      category,
      prominentPollutant,
      healthGuidance: style.healthGuidance,
      pollutants,
      weather: {
        temperatureC: tempC,
        humidityPct,
        windSpeedKmh,
        windDirectionDeg: windDirDeg,
        windDirectionLabel: formatWindDirection(windDirDeg),
        pressureHpa: curW.surface_pressure ? Math.round(curW.surface_pressure) : undefined,
        inversionRisk: computeInversionRisk(windSpeedKmh, humidityPct, tempC),
      },
      hourlyForecast,
      sevenDayTrend,
      lastUpdatedIso: new Date().toISOString(),
      dataSource: "Open-Meteo Air Quality & Weather API (CPCB NAQI computed)",
      isDemoData: false,
    };

    snapshotCache.set(snapKey, liveSnapshot, SNAPSHOT_CACHE_TTL_MS);
    return liveSnapshot;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Network error";
    return buildDemoAirQualitySnapshot(
      location,
      `Live environmental feed unreachable (${msg}); displaying clearly labeled DEMO DATA.`
    );
  }
}

export function deriveSmartAlerts(
  snapshot: AirQualitySnapshot,
  prefs: AlertPreferences
): SmartAlert[] {
  const alerts: SmartAlert[] = [];
  const nowIso = snapshot.lastUpdatedIso;

  if (prefs.severeAqiAlert && snapshot.aqi >= Math.max(301, prefs.aqiThreshold)) {
    alerts.push({
      id: `alert-severe-${snapshot.location.id}`,
      severity: snapshot.aqi > 400 ? "critical" : "warning",
      type: "severe_aqi",
      title: `${snapshot.category} Air Quality (${snapshot.aqi} CPCB AQI)`,
      message: `${snapshot.location.name} is experiencing ${snapshot.category} air driven by ${snapshot.prominentPollutant} (${snapshot.pollutants.pm25} ug/m3 PM2.5).`,
      actionText: "Shift outdoor activities indoors and use a well-fitted N95/FFP2 respirator outdoors.",
      timestampIso: nowIso,
    });
  }

  if (prefs.exerciseAdvisory && snapshot.aqi >= 201) {
    alerts.push({
      id: `alert-exercise-${snapshot.location.id}`,
      severity: "warning",
      type: "unsafe_exercise",
      title: "Unsafe Outdoor Exercise Window",
      message: `Deep breathing during outdoor jogging at AQI ${snapshot.aqi} multiplies fine particulate lung deposition.`,
      actionText: "Move cardio/yoga indoors until CPCB AQI improves below 150.",
      timestampIso: nowIso,
    });
  }

  if (prefs.rapidSpikeAlert && snapshot.hourlyForecast.length >= 6) {
    const next12 = snapshot.hourlyForecast.slice(0, 12);
    const peak = Math.max(...next12.map((h) => h.aqi));
    if (peak - snapshot.aqi >= 35) {
      const peakSlot = next12.find((h) => h.aqi === peak);
      alerts.push({
        id: `alert-spike-${snapshot.location.id}`,
        severity: "warning",
        type: "rapid_spike",
        title: `Forecast Spike to ${peak} AQI around ${peakSlot?.hourLabel ?? "tonight"}`,
        message: "Hourly dispersion model projects particulate buildup over the next 12 hours.",
        actionText: "Complete essential outdoor errands before the peak window and pre-seal bedrooms.",
        timestampIso: nowIso,
      });
    } else if (peak >= 201 && snapshot.aqi < 201) {
      alerts.push({
        id: `alert-poor-forecast-${snapshot.location.id}`,
        severity: "info",
        type: "poor_forecast",
        title: `Poor Air Quality Forecast Ahead (Peak ${peak} AQI)`,
        message: "Air quality is currently manageable, but forecast hours enter the Poor+ zone.",
        actionText: "Schedule outdoor errands earlier and prepare indoor filtration for tonight.",
        timestampIso: nowIso,
      });
    }
  }

  if (prefs.ventilationAdvisor) {
    const bestHour = [...snapshot.hourlyForecast]
      .sort((a, b) => a.aqi - b.aqi)[0];
    if (snapshot.aqi > 200) {
      alerts.push({
        id: `alert-vent-${snapshot.location.id}`,
        severity: "info",
        type: "ventilation_change",
        title: "Keep Windows Sealed During High Smog",
        message:
          bestHour && bestHour.aqi < 180
            ? `Lowest forecast AQI (${bestHour.aqi}) is expected around ${bestHour.hourLabel}.`
            : "Outdoor AQI remains elevated across the next 24h; rely on HEPA filtration & kitchen exhaust.",
        actionText: "Seal perimeter gaps and avoid opening road-facing windows during morning/evening rush.",
        timestampIso: nowIso,
      });
    }
  }

  if (prefs.inversionWeatherAlert && snapshot.weather.inversionRisk === "High") {
    alerts.push({
      id: `alert-inv-${snapshot.location.id}`,
      severity: "warning",
      type: "inversion_weather",
      title: "High Temperature Inversion Risk",
      message: `Calm winds (${snapshot.weather.windSpeedKmh} km/h) and ${snapshot.weather.humidityPct}% humidity trap emissions near ground level.`,
      actionText: "Expect slower smoke clearance; avoid evening outdoor workouts and open burning.",
      timestampIso: nowIso,
    });
  }

  return alerts;
}
