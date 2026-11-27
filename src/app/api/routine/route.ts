import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateDailyRoutine } from "@/lib/ai-engine";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { parseJsonWithSizeLimit } from "@/lib/request-guard";
import { LifestyleProfileSchema, SnapshotPayloadSchema } from "@/lib/validation";
import type { AirQualitySnapshot, UserLifestyleProfile } from "@/types/airaware";

const BodySchema = z.object({
  snapshot: SnapshotPayloadSchema,
  profile: LifestyleProfileSchema,
});

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`routine:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait before regenerating routine." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const bodyResult = await parseJsonWithSizeLimit(request);
    if (!bodyResult.ok) {
      return NextResponse.json({ error: bodyResult.error }, { status: bodyResult.status });
    }

    const parsed = BodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid routine request payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const plan = await generateDailyRoutine(
      parsed.data.snapshot as AirQualitySnapshot,
      parsed.data.profile as UserLifestyleProfile
    );
    return NextResponse.json(plan);
  } catch {
    return NextResponse.json(
      { error: "Unable to generate daily routine at this time." },
      { status: 500 }
    );
  }
}
