import { NextRequest, NextResponse } from "next/server";
import { resolveLocationQuery } from "@/lib/environmental-service";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { LocationSearchQuerySchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`locations:${ip}`, 40, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many location requests. Please retry shortly." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  const parsed = LocationSearchQuerySchema.safeParse({
    q: request.nextUrl.searchParams.get("q") ?? "",
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Query too long or invalid", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const locations = await resolveLocationQuery(parsed.data.q);
    return NextResponse.json(
      { locations },
      { headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=600" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to search locations" },
      { status: 500 }
    );
  }
}
