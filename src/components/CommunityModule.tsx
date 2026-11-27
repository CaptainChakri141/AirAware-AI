"use client";

import { useState } from "react";
import {
  Award,
  Check,
  MapPin,
  PlusCircle,
  Share2,
  Shield,
  Trophy,
  Users,
} from "lucide-react";
import type { CommunityChallenge, CommunityGroup } from "@/types/airaware";

interface CommunityModuleProps {
  groups: CommunityGroup[];
  challenges: CommunityChallenge[];
  onToggleJoinGroup: (groupId: string) => void;
  onCreateGroup: (name: string, city: string, pinCode: string) => void;
  onJoinChallenge: (challengeId: string) => void;
  onIncrementChallenge: (challengeId: string) => void;
}

const LEADERBOARD = [
  { alias: "GreenSector11", neighborhood: "Rohini", co2Kg: 48.2, badge: "Metro Mover" },
  { alias: "CleanCommuteBLR", neighborhood: "Whitefield", co2Kg: 41.6, badge: "Zero-Idling Ally" },
  { alias: "AndheriTransit", neighborhood: "Andheri W", co2Kg: 36.4, badge: "Clean Watt Champion" },
  { alias: "You (Local Alias)", neighborhood: "Your Area", co2Kg: 18.5, badge: "Active Member" },
];

export default function CommunityModule({
  groups,
  challenges,
  onToggleJoinGroup,
  onCreateGroup,
  onJoinChallenge,
  onIncrementChallenge,
}: CommunityModuleProps) {
  const [groupName, setGroupName] = useState("");
  const [groupCity, setGroupCity] = useState("");
  const [groupPin, setGroupPin] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const totalCollectiveCo2 = groups.reduce((s, g) => s + g.collectiveCo2AvoidedKg, 0);
  const earnedBadges = challenges.filter((c) => c.progress >= c.targetCount);

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!groupName.trim() || !groupCity.trim()) return;
    onCreateGroup(groupName.trim(), groupCity.trim(), groupPin.trim());
    setGroupName("");
    setGroupCity("");
    setGroupPin("");
  }

  async function handleShare(challenge: CommunityChallenge) {
    const text = `I completed ${challenge.progress}/${challenge.targetCount} ${challenge.unit} in the "${challenge.title}" clean-air challenge on AirAware AI!`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore clipboard restrictions
    }
    setCopiedId(challenge.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <div className="space-y-6">
      {/* Privacy & Collective Stats Header */}
      <div className="rounded-3xl border border-emerald-900/10 bg-[#0F2E24] p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-emerald-300" />
              <h2 className="text-xl font-bold">Neighborhood Clean-Air Community</h2>
            </div>
            <p className="mt-1 text-sm text-emerald-100/80">
              Join weekly clean-air challenges, track collective emissions avoided, and build cleaner
              neighborhoods.
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 px-4 py-3 text-right">
            <p className="text-[11px] uppercase tracking-wider text-emerald-200">
              Collective Estimated CO2 Avoided
            </p>
            <p className="text-2xl font-extrabold text-white">
              {totalCollectiveCo2.toLocaleString()} kg
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs text-emerald-100">
          <Shield className="h-4 w-4 shrink-0 text-emerald-300" />
          Privacy protected: Community boards display anonymous aliases and neighborhood aggregates
          only—household health or personal address details are never shared publicly.
        </div>
      </div>

      {/* Neighborhood Groups + Create Group */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <h3 className="text-base font-bold text-slate-900">Neighborhood Clean-Air Groups</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {groups.map((grp) => (
              <div
                key={grp.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-bold text-slate-900">{grp.name}</h4>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                      AQI {grp.avgNeighborhoodAqi}
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5" />
                    {grp.city} {grp.pinCode ? `(${grp.pinCode})` : ""}
                  </p>
                  <p className="mt-2 text-xs text-slate-600">
                    <strong>{grp.memberCount}</strong> members ·{" "}
                    <strong>{grp.collectiveCo2AvoidedKg} kg</strong> CO2 avoided
                  </p>
                </div>

                <button
                  onClick={() => onToggleJoinGroup(grp.id)}
                  className={`mt-3 w-full rounded-xl py-2 text-xs font-semibold transition ${
                    grp.joined
                      ? "border border-emerald-600 bg-emerald-50 text-emerald-900"
                      : "bg-[#113C2E] text-white hover:bg-emerald-800"
                  }`}
                >
                  {grp.joined ? "Joined Neighborhood" : "Join Group"}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Create Neighborhood Form */}
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-3"
        >
          <div className="flex items-center gap-2">
            <PlusCircle className="h-4 w-4 text-emerald-700" />
            <h3 className="text-sm font-bold text-slate-900">Create Neighborhood Group</h3>
          </div>
          <input
            type="text"
            required
            placeholder="Group name (e.g. Indiranagar Clean Air)"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            placeholder="City (e.g. Bengaluru)"
            value={groupCity}
            onChange={(e) => setGroupCity(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="PIN Code (optional)"
            value={groupPin}
            onChange={(e) => setGroupPin(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-slate-900 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            Create Group
          </button>
        </form>
      </div>

      {/* Weekly Clean-Air Challenges */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-slate-900">Weekly Clean-Air Challenges</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {challenges.map((c) => {
            const pct = Math.min(100, Math.round((c.progress / c.targetCount) * 100));
            const done = c.progress >= c.targetCount;
            return (
              <div
                key={c.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                    {c.category}
                  </span>
                  <span className="text-xs text-slate-500">{c.participants} participants</span>
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">{c.title}</h4>
                  <p className="mt-1 text-xs text-slate-600">{c.description}</p>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-600">
                      Progress: {c.progress}/{c.targetCount} {c.unit}
                    </span>
                    <span className="text-emerald-700">Badge: {c.badgeName}</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  {!c.joined ? (
                    <button
                      onClick={() => onJoinChallenge(c.id)}
                      className="flex-1 rounded-xl bg-[#113C2E] py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      Join Challenge
                    </button>
                  ) : (
                    <button
                      onClick={() => onIncrementChallenge(c.id)}
                      disabled={done}
                      className="flex-1 rounded-xl bg-emerald-700 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:bg-emerald-100 disabled:text-emerald-900"
                    >
                      {done ? "Challenge Completed!" : `+ Log 1 ${c.unit.replace(/s$/, "")}`}
                    </button>
                  )}

                  <button
                    onClick={() => handleShare(c)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {copiedId === c.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Share2 className="h-3.5 w-3.5" />
                        Share
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Leaderboard & Badges */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-600" />
            <h3 className="text-base font-bold text-slate-900">
              Neighborhood Leaderboard (Anonymized)
            </h3>
          </div>
          <div className="space-y-2">
            {LEADERBOARD.map((row, idx) => (
              <div
                key={row.alias}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="font-bold text-slate-900">{row.alias}</p>
                    <p className="text-slate-500">
                      {row.neighborhood} · {row.badge}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-emerald-800">{row.co2Kg} kg CO2</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <Award className="h-4 w-4 text-emerald-700" />
            <h3 className="text-base font-bold text-slate-900">Your Achievement Badges</h3>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {challenges.map((c) => {
              const unlocked = earnedBadges.some((b) => b.id === c.id);
              return (
                <div
                  key={c.id}
                  className={`rounded-xl border p-3 text-xs ${
                    unlocked
                      ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                      : "border-slate-100 bg-slate-50 text-slate-400"
                  }`}
                >
                  <p className="font-bold">{c.badgeName}</p>
                  <p className="mt-0.5 text-[11px]">
                    {unlocked ? "Unlocked!" : `${c.progress}/${c.targetCount} ${c.unit}`}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
