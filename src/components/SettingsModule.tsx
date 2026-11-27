"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  Database,
  Download,
  LogIn,
  LogOut,
  Settings,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase";
import type { AlertPreferences } from "@/types/airaware";

interface SettingsModuleProps {
  demoMode: boolean;
  onToggleDemoMode: (val: boolean) => void;
  alertPrefs: AlertPreferences;
  onUpdateAlertPrefs: (prefs: AlertPreferences) => void;
  onExportUserData: () => void;
  onResetAllData: () => void;
}

interface HealthSummary {
  integrations: {
    geminiConfigured: boolean;
    supabaseConfigured: boolean;
    openMeteoEnabled: boolean;
  };
}

export default function SettingsModule({
  demoMode,
  onToggleDemoMode,
  alertPrefs,
  onUpdateAlertPrefs,
  onExportUserData,
  onResetAllData,
}: SettingsModuleProps) {
  const supabaseEnabled = isSupabaseConfigured();
  const [health, setHealth] = useState<HealthSummary | null>(() =>
    process.env.NEXT_PUBLIC_STATIC_EXPORT === "true"
      ? {
          integrations: {
            geminiConfigured: false,
            supabaseConfigured: isSupabaseConfigured(),
            openMeteoEnabled: true,
          },
        }
      : null
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authUserEmail, setAuthUserEmail] = useState<string | null>(null);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_STATIC_EXPORT !== "true") {
      fetch("/api/health")
        .then((r) => r.json())
        .then((d) => setHealth(d))
        .catch(() => {});
    }

    const sb = getSupabaseBrowserClient();
    if (sb) {
      sb.auth.getUser().then(({ data }) => {
        setAuthUserEmail(data.user?.email ?? null);
      });
    }
  }, []);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    setAuthMessage(null);
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthMessage(error.message);
    } else {
      setAuthUserEmail(data.user?.email ?? email);
      setAuthMessage("Signed in via Supabase Authentication.");
    }
  }

  async function handleSignUp() {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    setAuthMessage(null);
    const { error } = await sb.auth.signUp({ email, password });
    if (error) {
      setAuthMessage(error.message);
    } else {
      setAuthMessage("Account created! Check your inbox if email verification is enabled.");
    }
  }

  async function handleSignOut() {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    await sb.auth.signOut();
    setAuthUserEmail(null);
    setAuthMessage("Signed out.");
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-emerald-700" />
          <h2 className="text-xl font-bold text-slate-900">
            Settings, Smart Alerts & Privacy
          </h2>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Manage environmental data mode, smart notification thresholds, Supabase authentication,
          and your personal data.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Data Source & Demo Mode */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-emerald-700" />
            <h3 className="text-base font-bold text-slate-900">
              Environmental Data & AI Integrations
            </h3>
          </div>

          <label className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs cursor-pointer">
            <div>
              <p className="font-bold text-slate-900">Demonstration Mode (DEMO DATA)</p>
              <p className="text-slate-500">
                Simulate realistic winter smog scenarios across Delhi, Mumbai, Bengaluru & Hyderabad.
              </p>
            </div>
            <input
              type="checkbox"
              checked={demoMode}
              onChange={(e) => onToggleDemoMode(e.target.checked)}
              className="h-5 w-5 accent-emerald-700"
            />
          </label>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between rounded-xl border border-slate-100 px-3.5 py-2.5">
              <span className="font-medium text-slate-700">Open-Meteo Air Quality & Weather</span>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-800">
                Enabled
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-100 px-3.5 py-2.5">
              <span className="font-medium text-slate-700">Google Gemini AI (Server-Side)</span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-semibold ${
                  health?.integrations.geminiConfigured
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-900"
                }`}
              >
                {health?.integrations.geminiConfigured
                  ? "Configured"
                  : "Not Configured (Safe Fallback)"}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-100 px-3.5 py-2.5">
              <span className="font-medium text-slate-700">Supabase Auth & PostgreSQL</span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-semibold ${
                  supabaseEnabled
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {supabaseEnabled ? "Configured" : "Local Storage Mode"}
              </span>
            </div>
          </div>
        </div>

        {/* Smart Alert Preferences */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-orange-600" />
            <h3 className="text-base font-bold text-slate-900">Smart Alert Preferences</h3>
          </div>

          {(
            [
              ["severeAqiAlert", "Severe / High AQI Threshold Alerts"],
              ["rapidSpikeAlert", "Rapid Forecast Pollution Spike Alerts"],
              ["exerciseAdvisory", "Unsafe Outdoor Exercise Advisories"],
              ["ventilationAdvisor", "Window Ventilation Timing Alerts"],
              ["inversionWeatherAlert", "Winter Inversion Weather Risk Alerts"],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex items-center justify-between rounded-xl border border-slate-100 px-3.5 py-2.5 text-xs cursor-pointer hover:bg-slate-50"
            >
              <span className="font-medium text-slate-800">{label}</span>
              <input
                type="checkbox"
                checked={alertPrefs[key]}
                onChange={(e) =>
                  onUpdateAlertPrefs({ ...alertPrefs, [key]: e.target.checked })
                }
                className="h-4 w-4 accent-emerald-700"
              />
            </label>
          ))}

          <label className="block rounded-xl border border-slate-100 px-3.5 py-2.5 text-xs">
            <div className="flex justify-between font-semibold text-slate-800">
              <span>Custom AQI Alert Threshold (CPCB)</span>
              <span className="text-orange-700">{alertPrefs.aqiThreshold}</span>
            </div>
            <input
              type="range"
              min={100}
              max={400}
              step={25}
              value={alertPrefs.aqiThreshold}
              onChange={(e) =>
                onUpdateAlertPrefs({
                  ...alertPrefs,
                  aqiThreshold: Number(e.target.value),
                })
              }
              className="mt-2 w-full accent-emerald-700"
            />
          </label>
        </div>

        {/* Supabase Auth */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <LogIn className="h-4 w-4 text-emerald-700" />
            <h3 className="text-base font-bold text-slate-900">Account & Authentication</h3>
          </div>

          {!supabaseEnabled ? (
            <div className="rounded-xl bg-slate-50 p-4 text-xs text-slate-600 border border-slate-200">
              <p className="font-bold text-slate-800">Running in Local Persistence Mode</p>
              <p className="mt-1">
                Your lifestyle profile, saved locations, routines, and impact logs are stored safely
                in your browser. Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in <code>.env.local</code> and apply{" "}
                <code>supabase/schema.sql</code> to enable cloud sync & multi-device login.
              </p>
            </div>
          ) : authUserEmail ? (
            <div className="space-y-3 text-xs">
              <p className="rounded-xl bg-emerald-50 p-3 font-semibold text-emerald-950">
                Signed in as {authUserEmail}
              </p>
              <button
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          ) : (
            <form onSubmit={handleSignIn} className="space-y-3 text-xs">
              <input
                type="email"
                required
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
              <input
                type="password"
                required
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#113C2E] py-2 font-semibold text-white"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={handleSignUp}
                  className="flex-1 rounded-xl border border-slate-200 py-2 font-semibold text-slate-700"
                >
                  Sign Up
                </button>
              </div>
              {authMessage && <p className="text-emerald-800 font-medium">{authMessage}</p>}
            </form>
          )}
        </div>

        {/* Privacy & Data Control */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
            <h3 className="text-base font-bold text-slate-900">Your Data & Privacy</h3>
          </div>
          <p className="text-xs text-slate-600">
            AirAware AI only uses browser geolocation when you explicitly click &ldquo;My
            Location&rdquo;, avoids storing sensitive medical records, and lets you export or erase
            your saved preferences anytime.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={onExportUserData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
            >
              <Download className="h-4 w-4" />
              Export My Data (JSON)
            </button>

            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100"
              >
                <Trash2 className="h-4 w-4" />
                Delete Local Profile & History
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    onResetAllData();
                    setConfirmReset(false);
                  }}
                  className="rounded-xl bg-rose-700 px-3 py-2 text-xs font-semibold text-white"
                >
                  Confirm Delete
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
