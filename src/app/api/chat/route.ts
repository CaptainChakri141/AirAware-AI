import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateAirBuddyReply } from "@/lib/ai-engine";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { parseJsonWithSizeLimit } from "@/lib/request-guard";
import { LifestyleProfileSchema, SnapshotPayloadSchema } from "@/lib/validation";
import type { AirQualitySnapshot, UserLifestyleProfile } from "@/types/airaware";

const ChatBodySchema = z.object({
  question: z.string().trim().min(1).max(1000),
  snapshot: SnapshotPayloadSchema,
  profile: LifestyleProfileSchema,
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(2000),
      })
    )
    .max(20)
    .default([]),
});

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`chat:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent to AirBuddy. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const bodyResult = await parseJsonWithSizeLimit(request);
    if (!bodyResult.ok) {
      return NextResponse.json({ error: bodyResult.error }, { status: bodyResult.status });
    }

    const parsed = ChatBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid chat request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { reply, engine } = await generateAirBuddyReply(
      parsed.data.question,
      parsed.data.snapshot as AirQualitySnapshot,
      parsed.data.profile as UserLifestyleProfile,
      parsed.data.history
    );

    return NextResponse.json({
      reply,
      engine,
      timestampIso: new Date().toISOString(),
      aqiUsed: parsed.data.snapshot.aqi,
      isDemoData: parsed.data.snapshot.isDemoData,
    });
  } catch {
    return NextResponse.json(
      { error: "AirBuddy is temporarily unable to process your message." },
      { status: 500 }
    );
  }
}
