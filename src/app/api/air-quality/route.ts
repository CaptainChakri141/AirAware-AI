import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { DEMO_LOCATIONS } from "@/lib/demo-data";
import { fetchAirQualitySnapshot } from "@/lib/environmental-service";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import type { LocationOption } from "@/types/airaware";

const QuerySchema = z.object({
  id: z.string().max(64).optional(),
  name: z.string().max(160).optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  pinCode: z.string().max(16).optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lon: z.coerce.number().min(-180).max(180).optional(),
  demo: z.enum(["true", "false"]).optional(),
});

export async function GET(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`aq:${ip}`, 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded for air quality queries." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  const raw = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = QuerySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid location parameters", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { id, name, city, state, pinCode, lat, lon, demo } = parsed.data;
  const forceDemo = demo === "true";

  let location: LocationOption = DEMO_LOCATIONS[0];
  if (lat !== undefined && lon !== undefined) {
    location = {
      id: id || `coords-${lat.toFixed(3)}-${lon.toFixed(3)}`,
      name: name || city || `Location (${lat.toFixed(2)}, ${lon.toFixed(2)})`,
      city: city || name || "Custom Location",
      state,
      pinCode,
      lat,
      lon,
    };
  } else if (id) {
    location = DEMO_LOCATIONS.find((l) => l.id === id) ?? DEMO_LOCATIONS[0];
  }

  const snapshot = await fetchAirQualitySnapshot(location, forceDemo);
  return NextResponse.json(snapshot, {
    headers: {
      "Cache-Control": forceDemo
        ? "no-store"
        : "public, max-age=120, stale-while-revalidate=300",
    },
  });
}
