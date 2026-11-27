import {
  fetchAirQualitySnapshot,
  resolveLocationQuery,
} from "@/lib/environmental-service";
import {
  buildRuleBasedAirBuddyReply,
  buildRuleBasedRecommendations,
  buildRuleBasedRoutine,
} from "@/lib/rule-engine";
import type {
  AirQualitySnapshot,
  DailyRoutinePlan,
  LocationOption,
  StructuredAiResponse,
  UserLifestyleProfile,
} from "@/types/airaware";

const isStaticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === "true";

export async function clientFetchAirQuality(
  loc: LocationOption,
  forceDemo: boolean,
  signal?: AbortSignal
): Promise<AirQualitySnapshot | null> {
  if (!isStaticExport) {
    try {
      const params = new URLSearchParams({
        id: loc.id,
        name: loc.name,
        city: loc.city,
        lat: String(loc.lat),
        lon: String(loc.lon),
        demo: forceDemo ? "true" : "false",
      });
      if (loc.pinCode) params.set("pinCode", loc.pinCode);
      if (loc.state) params.set("state", loc.state);

      const res = await fetch(`/api/air-quality?${params.toString()}`, { signal });
      if (res.ok) return (await res.json()) as AirQualitySnapshot;
    } catch (err) {
      if ((err as Error).name === "AbortError") throw err;
    }
  }
  return fetchAirQualitySnapshot(loc, forceDemo);
}

export async function clientSearchLocations(
  query: string
): Promise<LocationOption[]> {
  if (!isStaticExport) {
    try {
      const res = await fetch(`/api/locations?q=${encodeURIComponent(query)}`);
      if (res.ok) {
        const data = (await res.json()) as { locations?: LocationOption[] };
        return data.locations ?? [];
      }
    } catch {
      // fall through to browser Open-Meteo geocoding
    }
  }
  return resolveLocationQuery(query);
}

export async function clientFetchRecommendations(
  snapshot: AirQualitySnapshot,
  profile: UserLifestyleProfile,
  signal?: AbortSignal
): Promise<StructuredAiResponse> {
  if (!isStaticExport) {
    try {
      const res = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ snapshot, profile }),
        signal,
      });
      if (res.ok) return (await res.json()) as StructuredAiResponse;
    } catch (err) {
      if ((err as Error).name === "AbortError") throw err;
    }
  }
  return buildRuleBasedRecommendations(snapshot, profile);
}

export async function clientFetchRoutine(
  snapshot: AirQualitySnapshot,
  profile: UserLifestyleProfile,
  signal?: AbortSignal
): Promise<DailyRoutinePlan> {
  if (!isStaticExport) {
    try {
      const res = await fetch("/api/routine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ snapshot, profile }),
        signal,
      });
      if (res.ok) return (await res.json()) as DailyRoutinePlan;
    } catch (err) {
      if ((err as Error).name === "AbortError") throw err;
    }
  }
  return buildRuleBasedRoutine(snapshot, profile);
}

export async function clientAskAirBuddy(
  question: string,
  snapshot: AirQualitySnapshot,
  profile: UserLifestyleProfile,
  history: Array<{ role: "user" | "assistant"; content: string }>
): Promise<{
  reply: string;
  engine: "gemini" | "rule-based";
  timestampIso: string;
  aqiUsed: number;
  isDemoData: boolean;
}> {
  if (!isStaticExport) {
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, snapshot, profile, history }),
      });
      if (res.ok) {
        const data = await res.json();
        return {
          reply: data.reply,
          engine: data.engine,
          timestampIso: data.timestampIso,
          aqiUsed: data.aqiUsed,
          isDemoData: data.isDemoData,
        };
      }
    } catch {
      // fall through to grounded local reply
    }
  }
  const fallback = buildRuleBasedAirBuddyReply(question, snapshot, profile);
  return {
    reply: fallback.reply,
    engine: fallback.engine,
    timestampIso: new Date().toISOString(),
    aqiUsed: snapshot.aqi,
    isDemoData: snapshot.isDemoData,
  };
}
