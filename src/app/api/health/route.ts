import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    app: "AirAware AI",
    aqiStandard: "India CPCB NAQI (0-500)",
    integrations: {
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      supabaseConfigured: isSupabaseConfigured(),
      openMeteoEnabled: true,
    },
    timestamp: new Date().toISOString(),
  });
}
