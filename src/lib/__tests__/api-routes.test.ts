import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it } from "vitest";
import { GET as getAirQuality } from "@/app/api/air-quality/route";
import { POST as postChat } from "@/app/api/chat/route";
import { GET as getHealth } from "@/app/api/health/route";
import { GET as getLocations } from "@/app/api/locations/route";
import { POST as postRecommendations } from "@/app/api/recommendations/route";
import { POST as postRoutine } from "@/app/api/routine/route";
import { buildDemoAirQualitySnapshot, DEMO_LOCATIONS, SAMPLE_PROFILES } from "@/lib/demo-data";
import { clearRateLimitBuckets } from "@/lib/rate-limit";

describe("Next.js API Route Handlers", () => {
  beforeEach(() => {
    clearRateLimitBuckets();
  });

  it("GET /api/health returns CPCB standard and integration status", async () => {
    const res = await getHealth();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.status).toBe("ok");
    expect(json.aqiStandard).toBe("India CPCB NAQI (0-500)");
  });

  it("GET /api/locations resolves PIN codes and rejects overly long queries", async () => {
    const okReq = new NextRequest("http://localhost:3000/api/locations?q=110085");
    const okRes = await getLocations(okReq);
    expect(okRes.status).toBe(200);
    const okJson = await okRes.json();
    expect(okJson.locations[0].pinCode).toBe("110085");

    const badReq = new NextRequest(
      `http://localhost:3000/api/locations?q=${"a".repeat(120)}`
    );
    const badRes = await getLocations(badReq);
    expect(badRes.status).toBe(400);
  });

  it("GET /api/air-quality validates lat/lon and serves demo snapshot", async () => {
    const demoReq = new NextRequest(
      "http://localhost:3000/api/air-quality?id=delhi-ncr&demo=true"
    );
    const demoRes = await getAirQuality(demoReq);
    expect(demoRes.status).toBe(200);
    const snap = await demoRes.json();
    expect(snap.isDemoData).toBe(true);
    expect(snap.standard).toBe("India CPCB NAQI (0-500)");

    const badReq = new NextRequest(
      "http://localhost:3000/api/air-quality?lat=999&lon=77"
    );
    const badRes = await getAirQuality(badReq);
    expect(badRes.status).toBe(400);
  });

  it("POST /api/recommendations and /api/routine validate payloads and return structured output", async () => {
    const snapshot = buildDemoAirQualitySnapshot(DEMO_LOCATIONS[0]);
    const profile = SAMPLE_PROFILES[0];

    const recReq = new NextRequest("http://localhost:3000/api/recommendations", {
      method: "POST",
      body: JSON.stringify({ snapshot, profile }),
      headers: { "Content-Type": "application/json" },
    });
    const recRes = await postRecommendations(recReq);
    expect(recRes.status).toBe(200);
    const recJson = await recRes.json();
    expect(recJson.recommendations.length).toBeGreaterThanOrEqual(5);

    const rtReq = new NextRequest("http://localhost:3000/api/routine", {
      method: "POST",
      body: JSON.stringify({ snapshot, profile }),
      headers: { "Content-Type": "application/json" },
    });
    const rtRes = await postRoutine(rtReq);
    expect(rtRes.status).toBe(200);
    const rtJson = await rtRes.json();
    expect(rtJson.activities.length).toBe(7);

    const badRecReq = new NextRequest("http://localhost:3000/api/recommendations", {
      method: "POST",
      body: JSON.stringify({ invalid: true }),
      headers: { "Content-Type": "application/json" },
    });
    expect((await postRecommendations(badRecReq)).status).toBe(400);
  });

  it("POST /api/chat validates empty questions and returns grounded AirBuddy reply", async () => {
    const snapshot = buildDemoAirQualitySnapshot(DEMO_LOCATIONS[0]);
    const profile = SAMPLE_PROFILES[0];

    const chatReq = new NextRequest("http://localhost:3000/api/chat", {
      method: "POST",
      body: JSON.stringify({
        question: "Which mask should I use?",
        snapshot,
        profile,
        history: [],
      }),
      headers: { "Content-Type": "application/json" },
    });
    const chatRes = await postChat(chatReq);
    expect(chatRes.status).toBe(200);
    const chatJson = await chatRes.json();
    expect(chatJson.reply).toContain("N95");

    const emptyReq = new NextRequest("http://localhost:3000/api/chat", {
      method: "POST",
      body: JSON.stringify({ question: "   ", snapshot, profile, history: [] }),
      headers: { "Content-Type": "application/json" },
    });
    expect((await postChat(emptyReq)).status).toBe(400);
  });

  it("enforces 413 payload size limit and 429 rate limits on POST endpoints", async () => {
    const oversized = new NextRequest("http://localhost:3000/api/chat", {
      method: "POST",
      body: JSON.stringify({ padding: "x".repeat(70_000) }),
      headers: { "Content-Type": "application/json" },
    });
    expect((await postChat(oversized)).status).toBe(413);

    const snapshot = buildDemoAirQualitySnapshot(DEMO_LOCATIONS[0]);
    const profile = SAMPLE_PROFILES[0];
    let hit429 = false;
    for (let i = 0; i < 35; i++) {
      const req = new NextRequest("http://localhost:3000/api/chat", {
        method: "POST",
        body: JSON.stringify({ question: "mask?", snapshot, profile, history: [] }),
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "10.0.0.42",
        },
      });
      const res = await postChat(req);
      if (res.status === 429) {
        hit429 = true;
        break;
      }
    }
    expect(hit429).toBe(true);
  });
});
