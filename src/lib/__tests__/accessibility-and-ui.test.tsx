import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import AirAwareApp from "@/components/AirAwareApp";
import AirBuddyModule from "@/components/AirBuddyModule";
import AirQualityModule from "@/components/AirQualityModule";
import ErrorBoundary from "@/components/ErrorBoundary";
import IndoorAirModule from "@/components/IndoorAirModule";
import RoutineModule from "@/components/RoutineModule";
import { buildDemoAirQualitySnapshot, DEMO_LOCATIONS, SAMPLE_PROFILES } from "@/lib/demo-data";
import { buildRuleBasedRoutine } from "@/lib/rule-engine";

describe("WCAG 2.1 AA Accessibility & UI Component Rendering", () => {
  const snapshot = buildDemoAirQualitySnapshot(DEMO_LOCATIONS[0]);
  const profile = SAMPLE_PROFILES[0];

  it("renders skip link, main landmark, aria-current, and non-color CPCB indicators", () => {
    const html = renderToStaticMarkup(<AirAwareApp initialSnapshot={snapshot} />);
    expect(html).toContain('href="#main-content"');
    expect(html).toContain('id="main-content"');
    expect(html).toContain('aria-current="page"');
    expect(html).toContain("DEMO DATA");
    expect(html).toContain("India CPCB NAQI (0-500)");
  });

  it("renders .sr-only twin data tables for forecast and 7-day charts", () => {
    const html = renderToStaticMarkup(
      <AirQualityModule
        mode="overview"
        snapshot={snapshot}
        savedLocations={DEMO_LOCATIONS}
        comparisonSnapshots={[snapshot]}
        loading={false}
        onRefresh={() => {}}
        onSelectLocation={() => {}}
        onSaveLocation={() => {}}
        onAddComparisonLocation={() => {}}
        onUseGeolocation={() => {}}
        geolocating={false}
      />
    );
    expect(html).toContain("Next 24-hour CPCB AQI forecast values");
    expect(html).toContain("7-day CPCB AQI daily average and peak summary");
    expect(html).toContain('aria-pressed="true"');
  });

  it("renders accessible routine checkboxes, progressbar, and habit comparison", () => {
    const routine = buildRuleBasedRoutine(snapshot, profile);
    const html = renderToStaticMarkup(
      <RoutineModule
        routine={routine}
        savedRoutines={[]}
        loading={false}
        onGenerateRoutine={() => {}}
        onSaveRoutine={() => {}}
        onToggleActivity={() => {}}
      />
    );
    expect(html).toContain('role="progressbar"');
    expect(html).toContain('role="checkbox"');
    expect(html).toContain("Routine vs Previous Habits");
  });

  it("renders indoor scientific houseplant note, DIY Corsi-Rosenthal, and exposure estimator", () => {
    const html = renderToStaticMarkup(
      <IndoorAirModule snapshot={snapshot} profile={profile} />
    );
    expect(html).toContain("cannot meaningfully remove dangerous PM2.5");
    expect(html).toContain("Corsi-Rosenthal");
    expect(html).toContain("Daily PM2.5 Exposure Estimator");
  });

  it("renders AirBuddy role=log feed and respiratory emergency 108/112 guidance", () => {
    const html = renderToStaticMarkup(
      <AirBuddyModule snapshot={snapshot} profile={profile} />
    );
    expect(html).toContain('role="log"');
    expect(html).toContain("108/112");

    const severeHtml = renderToStaticMarkup(
      <AirBuddyModule snapshot={{ ...snapshot, aqi: 420, category: "Severe" }} profile={profile} />
    );
    expect(severeHtml).toContain("Severe Pollution");
  });

  it("renders children cleanly inside ErrorBoundary", () => {
    const html = renderToStaticMarkup(
      <ErrorBoundary>
        <div>Healthy Widget</div>
      </ErrorBoundary>
    );
    expect(html).toContain("Healthy Widget");
  });
});
