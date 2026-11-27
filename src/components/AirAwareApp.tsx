"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Bot,
  CalendarClock,
  Home,
  LayoutDashboard,
  Leaf,
  Loader2,
  Menu,
  Settings,
  Sparkles,
  Users,
  Wind,
  X,
} from "lucide-react";
import AirQualityModule from "@/components/AirQualityModule";
import RightAiPanel from "@/components/RightAiPanel";
import { getCpcbStyle } from "@/lib/cpcb-aqi";
import {
  buildDemoAirQualitySnapshot,
  DEMO_LOCATIONS,
  INITIAL_COMMUNITY_CHALLENGES,
  INITIAL_COMMUNITY_GROUPS,
  SAMPLE_PROFILES,
} from "@/lib/demo-data";
import { deriveSmartAlerts } from "@/lib/environmental-service";
import type {
  AirQualitySnapshot,
  AlertPreferences,
  CommunityChallenge,
  CommunityGroup,
  DailyRoutinePlan,
  ImpactEntry,
  LocationOption,
  NavSection,
  StructuredAiResponse,
  SustainableAlternative,
  UserLifestyleProfile,
} from "@/types/airaware";

const ModuleLoader = () => (
  <div className="flex items-center justify-center rounded-3xl border border-slate-200 bg-white py-16 text-sm text-slate-600">
    <Loader2 className="mr-2 h-5 w-5 animate-spin text-emerald-700" aria-hidden="true" />
    Loading module...
  </div>
);

const RoutineModule = dynamic(() => import("@/components/RoutineModule"), {
  loading: ModuleLoader,
});
const IndoorAirModule = dynamic(() => import("@/components/IndoorAirModule"), {
  loading: ModuleLoader,
});
const SustainableChoicesModule = dynamic(
  () => import("@/components/SustainableChoicesModule"),
  { loading: ModuleLoader }
);
const ImpactTrackerModule = dynamic(() => import("@/components/ImpactTrackerModule"), {
  loading: ModuleLoader,
});
const CommunityModule = dynamic(() => import("@/components/CommunityModule"), {
  loading: ModuleLoader,
});
const LearnModule = dynamic(() => import("@/components/LearnModule"), {
  loading: ModuleLoader,
});
const AirBuddyModule = dynamic(() => import("@/components/AirBuddyModule"), {
  loading: ModuleLoader,
});
const SettingsModule = dynamic(() => import("@/components/SettingsModule"), {
  loading: ModuleLoader,
});

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "air-quality", label: "Air Quality", icon: Wind },
  { id: "routine", label: "My Daily Routine", icon: CalendarClock },
  { id: "indoor", label: "Indoor Air", icon: Home },
  { id: "choices", label: "Sustainable Choices", icon: Leaf },
  { id: "impact", label: "Impact Tracker", icon: Activity },
  { id: "community", label: "Community", icon: Users },
  { id: "learn", label: "Learn", icon: BookOpen },
  { id: "airbuddy", label: "AirBuddy AI", icon: Bot },
  { id: "settings", label: "Settings", icon: Settings },
];

const INITIAL_IMPACT_ENTRIES: ImpactEntry[] = [
  {
    id: "imp-init-1",
    dateIso: new Date().toISOString(),
    activityType: "Public Transport",
    description: "Switched 8 km from Petrol Car to Public Metro / Electric Bus",
    distanceKm: 8,
    passengers: 1,
    energyKwhSaved: 0,
    co2AvoidedKg: 1.2,
    vehicleKmAvoided: 8,
  },
];

const DEFAULT_ALERT_PREFS: AlertPreferences = {
  severeAqiAlert: true,
  rapidSpikeAlert: true,
  exerciseAdvisory: true,
  ventilationAdvisor: true,
  inversionWeatherAlert: true,
  aqiThreshold: 250,
};

const STORAGE_KEY = "airaware_ai_state_v1";

export default function AirAwareApp({
  initialSnapshot,
}: {
  initialSnapshot: AirQualitySnapshot;
}) {
  const [activeNav, setActiveNav] = useState<NavSection>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileAiOpen, setMobileAiOpen] = useState(false);

  const [demoMode, setDemoMode] = useState(false);
  const [savedLocations, setSavedLocations] = useState<LocationOption[]>(DEMO_LOCATIONS);
  const [activeLocation, setActiveLocation] = useState<LocationOption>(
    initialSnapshot.location
  );
  const [snapshot, setSnapshot] = useState<AirQualitySnapshot>(initialSnapshot);
  const [comparisonSnapshots, setComparisonSnapshots] = useState<AirQualitySnapshot[]>(() =>
    DEMO_LOCATIONS.map((loc) =>
      loc.id === initialSnapshot.location.id
        ? initialSnapshot
        : buildDemoAirQualitySnapshot(loc)
    )
  );
  const [loadingAq, setLoadingAq] = useState(false);
  const [geolocating, setGeolocating] = useState(false);

  const [profile, setProfile] = useState<UserLifestyleProfile>(SAMPLE_PROFILES[0]);
  const [recommendations, setRecommendations] = useState<StructuredAiResponse | null>(null);
  const [loadingRecs, setLoadingRecs] = useState(false);

  const [routine, setRoutine] = useState<DailyRoutinePlan | null>(null);
  const [savedRoutines, setSavedRoutines] = useState<DailyRoutinePlan[]>([]);
  const [loadingRoutine, setLoadingRoutine] = useState(false);

  const [adoptedChoices, setAdoptedChoices] = useState<string[]>(["alt-commute-transit"]);
  const [impactEntries, setImpactEntries] = useState<ImpactEntry[]>(INITIAL_IMPACT_ENTRIES);
  const [groups, setGroups] = useState<CommunityGroup[]>(INITIAL_COMMUNITY_GROUPS);
  const [challenges, setChallenges] = useState<CommunityChallenge[]>(
    INITIAL_COMMUNITY_CHALLENGES
  );

  const [alertPrefs, setAlertPrefs] = useState<AlertPreferences>(DEFAULT_ALERT_PREFS);
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);

  const skipInitialFetchRef = useRef(true);
  const aiAbortRef = useRef<AbortController | null>(null);

  // Close mobile drawers on Escape key
  useEffect(() => {
    if (!mobileMenuOpen && !mobileAiOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setMobileAiOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen, mobileAiOpen]);

  // Hydrate persisted state once on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.profile) setProfile(parsed.profile);
        if (parsed.savedLocations?.length) setSavedLocations(parsed.savedLocations);
        if (parsed.impactEntries) setImpactEntries(parsed.impactEntries);
        if (parsed.savedRoutines) setSavedRoutines(parsed.savedRoutines);
        if (parsed.adoptedChoices) setAdoptedChoices(parsed.adoptedChoices);
        if (parsed.alertPrefs) setAlertPrefs(parsed.alertPrefs);
        if (typeof parsed.demoMode === "boolean") setDemoMode(parsed.demoMode);
      }
    } catch {
      // ignore invalid storage
    }
  }, []);

  // Persist key user state
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          profile,
          savedLocations,
          impactEntries,
          savedRoutines,
          adoptedChoices,
          alertPrefs,
          demoMode,
        })
      );
    } catch {
      // ignore quota issues
    }
  }, [
    profile,
    savedLocations,
    impactEntries,
    savedRoutines,
    adoptedChoices,
    alertPrefs,
    demoMode,
  ]);

  const fetchLocationSnapshot = useCallback(
    async (loc: LocationOption, forceDemo: boolean, signal?: AbortSignal) => {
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
      if (!res.ok) return null;
      return (await res.json()) as AirQualitySnapshot;
    },
    []
  );

  const fetchSnapshotForLocation = useCallback(
    async (loc: LocationOption, forceDemo: boolean) => {
      setLoadingAq(true);
      try {
        const data = await fetchLocationSnapshot(loc, forceDemo);
        if (data) {
          setSnapshot(data);
          setComparisonSnapshots((prev) => {
            const exists = prev.some((p) => p.location.id === data.location.id);
            if (exists) {
              return prev.map((p) => (p.location.id === data.location.id ? data : p));
            }
            return [data, ...prev].slice(0, 5);
          });
        }
      } finally {
        setLoadingAq(false);
      }
    },
    [fetchLocationSnapshot]
  );

  // Sync comparison cities in parallel on mount or when demoMode changes
  useEffect(() => {
    const controller = new AbortController();
    Promise.all(
      DEMO_LOCATIONS.map((loc) =>
        fetchLocationSnapshot(loc, demoMode, controller.signal).catch(() => null)
      )
    ).then((results) => {
      const valid = results.filter((r): r is AirQualitySnapshot => r !== null);
      if (valid.length > 0) {
        setComparisonSnapshots((prev) => {
          const customExtras = prev.filter(
            (p) => !DEMO_LOCATIONS.some((d) => d.id === p.location.id)
          );
          return [...valid, ...customExtras].slice(0, 6);
        });
      }
    });
    return () => controller.abort();
  }, [demoMode, fetchLocationSnapshot]);

  // Skip redundant initial fetch for initialSnapshot on mount
  useEffect(() => {
    if (skipInitialFetchRef.current) {
      skipInitialFetchRef.current = false;
      return;
    }
    fetchSnapshotForLocation(activeLocation, demoMode);
  }, [activeLocation, demoMode, fetchSnapshotForLocation]);

  const fetchAiAndRoutine = useCallback(
    async (snap: AirQualitySnapshot, prof: UserLifestyleProfile) => {
      aiAbortRef.current?.abort();
      const controller = new AbortController();
      aiAbortRef.current = controller;

      setLoadingRecs(true);
      setLoadingRoutine(true);
      const body = JSON.stringify({ snapshot: snap, profile: prof });

      try {
        const [recRes, rtRes] = await Promise.all([
          fetch("/api/recommendations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body,
            signal: controller.signal,
          }),
          fetch("/api/routine", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body,
            signal: controller.signal,
          }),
        ]);

        if (recRes.ok) {
          setRecommendations((await recRes.json()) as StructuredAiResponse);
        }
        if (rtRes.ok) {
          setRoutine((await rtRes.json()) as DailyRoutinePlan);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          // ignore cancelled requests
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingRecs(false);
          setLoadingRoutine(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    fetchAiAndRoutine(snapshot, profile);
    return () => aiAbortRef.current?.abort();
  }, [snapshot, profile, fetchAiAndRoutine]);

  function handleSelectLocation(loc: LocationOption) {
    setActiveLocation(loc);
  }

  function handleSaveLocation(loc: LocationOption) {
    setSavedLocations((prev) => {
      if (prev.some((p) => p.id === loc.id)) return prev;
      return [loc, ...prev].slice(0, 6);
    });
  }

  async function handleAddComparisonLocation(loc: LocationOption) {
    const data = await fetchLocationSnapshot(loc, demoMode);
    if (data) {
      setComparisonSnapshots((prev) => {
        if (prev.some((p) => p.location.id === data.location.id)) return prev;
        return [data, ...prev].slice(0, 6);
      });
    }
  }

  function handleUseGeolocation() {
    if (!navigator.geolocation) return;
    setGeolocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc: LocationOption = {
          id: `gps-${pos.coords.latitude.toFixed(2)}-${pos.coords.longitude.toFixed(2)}`,
          name: "My Current Location (GPS)",
          city: "Current Area",
          lat: Number(pos.coords.latitude.toFixed(4)),
          lon: Number(pos.coords.longitude.toFixed(4)),
        };
        handleSaveLocation(loc);
        handleSelectLocation(loc);
        setGeolocating(false);
      },
      () => {
        setGeolocating(false);
      },
      { timeout: 8000 }
    );
  }

  function handleSwitchProfile(nextProfile: UserLifestyleProfile) {
    setProfile(nextProfile);
    const matchingLoc = savedLocations.find((l) => l.id === nextProfile.locationId);
    if (matchingLoc) {
      setActiveLocation(matchingLoc);
    }
  }

  const activeAlerts = useMemo(
    () =>
      deriveSmartAlerts(snapshot, alertPrefs).filter(
        (a) => !dismissedAlerts.includes(a.id)
      ),
    [snapshot, alertPrefs, dismissedAlerts]
  );

  const aqiStyle = getCpcbStyle(snapshot.category);

  function handleExportData() {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            profile,
            savedLocations,
            savedRoutines,
            impactEntries,
            adoptedChoices,
            exportedAt: new Date().toISOString(),
          },
          null,
          2
        ),
      ],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "airaware-ai-my-data.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleResetData() {
    localStorage.removeItem(STORAGE_KEY);
    setProfile(SAMPLE_PROFILES[0]);
    setSavedLocations(DEMO_LOCATIONS);
    setActiveLocation(DEMO_LOCATIONS[0]);
    setImpactEntries(INITIAL_IMPACT_ENTRIES);
    setSavedRoutines([]);
    setAdoptedChoices([]);
    setAlertPrefs(DEFAULT_ALERT_PREFS);
    setDemoMode(false);
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* WCAG Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-[#113C2E] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-emerald-950/10 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-xl border border-slate-200 p-2 text-slate-700 lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <div className="flex items-center gap-2.5">
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#113C2E] text-white shadow-xs"
                aria-hidden="true"
              >
                <Wind className="h-5 w-5 text-emerald-300" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                    AirAware AI
                  </h1>
                  {snapshot.isDemoData && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900 border border-amber-300">
                      DEMO DATA
                    </span>
                  )}
                </div>
                <p className="hidden text-[11px] text-slate-600 sm:block">
                  Breathe Smarter. Live Healthier. Build Cleaner Communities.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setActiveNav("air-quality")}
              aria-label={`Current air quality in ${snapshot.location.city} is ${snapshot.aqi} CPCB AQI, ${snapshot.category}. View air quality details.`}
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs hover:border-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <span className="hidden font-semibold text-slate-700 sm:inline">
                {snapshot.location.city}:
              </span>
              <span className="font-extrabold text-slate-900">{snapshot.aqi}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${aqiStyle.badgeBg} ${aqiStyle.badgeText}`}
              >
                {snapshot.category}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileAiOpen((v) => !v)}
              aria-expanded={mobileAiOpen}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white xl:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              AI Plan
            </button>
          </div>
        </div>
      </header>

      {/* Main 3-Column Shell */}
      <div className="mx-auto flex w-full max-w-[1600px] flex-1 gap-6 px-4 py-5 pb-24 sm:px-6 lg:pb-8">
        {/* Desktop Left Sidebar */}
        <aside className="hidden w-60 shrink-0 lg:block" aria-label="Primary navigation">
          <nav className="sticky top-20 space-y-1 rounded-2xl border border-emerald-900/10 bg-white p-3 shadow-sm">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => setActiveNav(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                    active
                      ? "bg-[#113C2E] text-white shadow-xs"
                      : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-950"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${active ? "text-emerald-300" : "text-slate-500"}`}
                    aria-hidden="true"
                  />
                  {item.label}
                </button>
              );
            })}

            <div className="mt-4 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-600 border border-slate-200/70">
              <p className="font-bold text-slate-800">CPCB NAQI Standard</p>
              <p className="mt-0.5">
                All readings strictly use India&apos;s 0–500 CPCB scale.
              </p>
            </div>
          </nav>
        </aside>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div
              className="h-full w-72 bg-white p-4 shadow-2xl space-y-1 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="font-bold text-slate-900">AirAware AI Menu</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1 text-slate-600 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => {
                      setActiveNav(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      active
                        ? "bg-[#113C2E] text-white"
                        : "text-slate-700 hover:bg-emerald-50"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Center Main Content */}
        <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 space-y-5 focus:outline-none">
          {/* Top Critical Smart Alert Banner */}
          {activeAlerts.some((a) => a.severity === "critical" || a.severity === "warning") &&
            activeNav === "overview" && (
              <div
                role="alert"
                className="flex items-start justify-between gap-3 rounded-2xl border border-orange-300 bg-orange-50 px-4 py-3 text-xs text-orange-950"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-orange-700" aria-hidden="true" />
                  <div>
                    <p className="font-bold">{activeAlerts[0].title}</p>
                    <p className="mt-0.5">{activeAlerts[0].actionText}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveNav("airbuddy")}
                  className="shrink-0 rounded-lg bg-orange-700 px-3 py-1.5 font-semibold text-white hover:bg-orange-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
                >
                  Ask AirBuddy
                </button>
              </div>
            )}

          {(activeNav === "overview" || activeNav === "air-quality") && (
            <AirQualityModule
              mode={activeNav}
              snapshot={snapshot}
              savedLocations={savedLocations}
              comparisonSnapshots={comparisonSnapshots}
              loading={loadingAq}
              onRefresh={() => fetchSnapshotForLocation(activeLocation, demoMode)}
              onSelectLocation={handleSelectLocation}
              onSaveLocation={handleSaveLocation}
              onAddComparisonLocation={handleAddComparisonLocation}
              onUseGeolocation={handleUseGeolocation}
              geolocating={geolocating}
            />
          )}

          {activeNav === "routine" && (
            <RoutineModule
              routine={routine}
              savedRoutines={savedRoutines}
              loading={loadingRoutine}
              onGenerateRoutine={() => fetchAiAndRoutine(snapshot, profile)}
              onSaveRoutine={() => {
                if (!routine) return;
                setSavedRoutines((prev) => [
                  { ...routine, savedAtIso: new Date().toISOString() },
                  ...prev.filter((r) => r.id !== routine.id),
                ]);
              }}
              onToggleActivity={(actId) => {
                setRoutine((prev) => {
                  if (!prev) return prev;
                  return {
                    ...prev,
                    activities: prev.activities.map((a) =>
                      a.id === actId ? { ...a, completed: !a.completed } : a
                    ),
                  };
                });
              }}
            />
          )}

          {activeNav === "indoor" && (
            <IndoorAirModule snapshot={snapshot} profile={profile} />
          )}

          {activeNav === "choices" && (
            <SustainableChoicesModule
              snapshot={snapshot}
              adoptedIds={adoptedChoices}
              onToggleAdopt={(alt: SustainableAlternative) => {
                setAdoptedChoices((prev) =>
                  prev.includes(alt.id)
                    ? prev.filter((id) => id !== alt.id)
                    : [...prev, alt.id]
                );
              }}
            />
          )}

          {activeNav === "impact" && (
            <ImpactTrackerModule
              entries={impactEntries}
              communityActionsCount={challenges.reduce((s, c) => s + c.progress, 0)}
              sustainableAdoptedCount={adoptedChoices.length}
              onAddEntry={(entry) => setImpactEntries((prev) => [entry, ...prev])}
              onDeleteEntry={(id) =>
                setImpactEntries((prev) => prev.filter((e) => e.id !== id))
              }
            />
          )}

          {activeNav === "community" && (
            <CommunityModule
              groups={groups}
              challenges={challenges}
              onToggleJoinGroup={(groupId) =>
                setGroups((prev) =>
                  prev.map((g) =>
                    g.id === groupId
                      ? {
                          ...g,
                          joined: !g.joined,
                          memberCount: g.joined ? g.memberCount - 1 : g.memberCount + 1,
                        }
                      : g
                  )
                )
              }
              onCreateGroup={(name, city, pinCode) =>
                setGroups((prev) => [
                  {
                    id: `grp-${Date.now()}`,
                    name,
                    city,
                    pinCode: pinCode || "Local",
                    memberCount: 1,
                    collectiveCo2AvoidedKg: 0,
                    avgNeighborhoodAqi: snapshot.aqi,
                    joined: true,
                  },
                  ...prev,
                ])
              }
              onJoinChallenge={(challengeId) =>
                setChallenges((prev) =>
                  prev.map((c) =>
                    c.id === challengeId
                      ? { ...c, joined: true, participants: c.participants + 1 }
                      : c
                  )
                )
              }
              onIncrementChallenge={(challengeId) =>
                setChallenges((prev) =>
                  prev.map((c) =>
                    c.id === challengeId
                      ? { ...c, progress: Math.min(c.targetCount, c.progress + 1) }
                      : c
                  )
                )
              }
            />
          )}

          {activeNav === "learn" && <LearnModule />}

          {activeNav === "airbuddy" && (
            <AirBuddyModule snapshot={snapshot} profile={profile} />
          )}

          {activeNav === "settings" && (
            <SettingsModule
              demoMode={demoMode}
              onToggleDemoMode={setDemoMode}
              alertPrefs={alertPrefs}
              onUpdateAlertPrefs={setAlertPrefs}
              onExportUserData={handleExportData}
              onResetAllData={handleResetData}
            />
          )}
        </main>

        {/* Desktop Right AI Insights Panel */}
        <div className="hidden w-96 shrink-0 xl:block">
          <div className="sticky top-20">
            <RightAiPanel
              profile={profile}
              savedLocations={savedLocations}
              recommendations={recommendations}
              loadingRecs={loadingRecs}
              alerts={activeAlerts}
              onSwitchProfile={handleSwitchProfile}
              onRefreshRecommendations={() => fetchAiAndRoutine(snapshot, profile)}
              onDismissAlert={(id) => setDismissedAlerts((prev) => [...prev, id])}
            />
          </div>
        </div>
      </div>

      {/* Mobile Collapsible AI Panel Sheet */}
      {mobileAiOpen && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-slate-950/50 xl:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="AI Insights and Lifestyle Profile"
          onClick={() => setMobileAiOpen(false)}
        >
          <div
            className="h-full w-full max-w-md overflow-y-auto bg-[#F5F9F6] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-bold text-slate-900">AI Insights &amp; Profile</span>
              <button
                type="button"
                onClick={() => setMobileAiOpen(false)}
                aria-label="Close AI insights panel"
                className="rounded-lg bg-white p-1.5 text-slate-600"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <RightAiPanel
              profile={profile}
              savedLocations={savedLocations}
              recommendations={recommendations}
              loadingRecs={loadingRecs}
              alerts={activeAlerts}
              onSwitchProfile={handleSwitchProfile}
              onRefreshRecommendations={() => fetchAiAndRoutine(snapshot, profile)}
              onDismissAlert={(id) => setDismissedAlerts((prev) => [...prev, id])}
            />
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 py-2 backdrop-blur-md lg:hidden"
      >
        {(
          [
            { id: "overview", label: "Overview", icon: LayoutDashboard },
            { id: "routine", label: "Routine", icon: CalendarClock },
            { id: "indoor", label: "Indoor", icon: Home },
            { id: "impact", label: "Impact", icon: Activity },
            { id: "airbuddy", label: "AirBuddy", icon: Bot },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => setActiveNav(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded ${
                active ? "text-emerald-800" : "text-slate-600"
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
