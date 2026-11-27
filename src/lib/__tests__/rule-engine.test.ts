import { describe, expect, it } from "vitest";
import {
  buildRuleBasedAirBuddyReply,
  buildRuleBasedRecommendations,
  buildRuleBasedRoutine,
} from "@/lib/rule-engine";
import {
  buildDemoAirQualitySnapshot,
  DEMO_LOCATIONS,
  INDOOR_ROOM_GUIDES,
  SAMPLE_PROFILES,
  SUSTAINABLE_ALTERNATIVES,
} from "@/lib/demo-data";

describe("Persona-specific AI rule engine & domain guidance", () => {
  it("adapts recommendations across Delhi family vs Bengaluru private-car personas", () => {
    const delhiSnap = buildDemoAirQualitySnapshot(DEMO_LOCATIONS[0]);
    const blrSnap = buildDemoAirQualitySnapshot(DEMO_LOCATIONS[2]);

    const delhiRecs = buildRuleBasedRecommendations(delhiSnap, SAMPLE_PROFILES[0]);
    const blrRecs = buildRuleBasedRecommendations(blrSnap, SAMPLE_PROFILES[2]);

    expect(delhiRecs.risk_level).toBe("High");
    expect(delhiRecs.recommendations.some((r) => r.action.includes("indoors"))).toBe(true);
    expect(blrRecs.risk_level).toBe("Low");
    expect(blrRecs.recommendations.some((r) => r.action.includes("Metro/Bus"))).toBe(true);
  });

  it("includes previous habit comparisons on every daily routine slot", () => {
    const snap = buildDemoAirQualitySnapshot(DEMO_LOCATIONS[1]);
    const routine = buildRuleBasedRoutine(snap, SAMPLE_PROFILES[1]);
    expect(routine.activities.length).toBe(7);
    routine.activities.forEach((slot) => {
      expect(slot.previousHabit.length).toBeGreaterThan(5);
      expect(slot.exposureReductionNote.length).toBeGreaterThan(5);
    });
  });

  it("handles all AirBuddy critical questions and emergency escalation", () => {
    const severeSnap = buildDemoAirQualitySnapshot(DEMO_LOCATIONS[0]);

    const emergency = buildRuleBasedAirBuddyReply(
      "My child is having shortness of breath and wheezing",
      severeSnap,
      SAMPLE_PROFILES[0]
    );
    expect(emergency.reply).toContain("108 / 112");

    const windowAns = buildRuleBasedAirBuddyReply(
      "Is opening windows beneficial today?",
      severeSnap,
      SAMPLE_PROFILES[0]
    );
    expect(windowAns.reply).toContain("Keep windows closed");

    const pmDiff = buildRuleBasedAirBuddyReply(
      "What is the difference between PM2.5 and PM10?",
      severeSnap,
      SAMPLE_PROFILES[0]
    );
    expect(pmDiff.reply).toContain("alveoli");
  });

  it("covers all 5 indoor rooms and marks walking/cycling AQI conditional", () => {
    expect(Object.keys(INDOOR_ROOM_GUIDES)).toEqual([
      "Bedroom",
      "Living Room",
      "Kitchen",
      "Children's Room",
      "Office & Study Room",
    ]);
    const shortTrip = SUSTAINABLE_ALTERNATIVES.find((a) => a.id === "alt-short-trip");
    expect(shortTrip?.isAqiConditional).toBe(true);
    expect(shortTrip?.safeMaxAqi).toBe(100);
  });
});
