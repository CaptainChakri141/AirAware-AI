"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Bot,
  Loader2,
  PhoneCall,
  Send,
  ShieldAlert,
  Sparkles,
  User,
} from "lucide-react";
import type {
  AirQualitySnapshot,
  ChatMessage,
  UserLifestyleProfile,
} from "@/types/airaware";

interface AirBuddyModuleProps {
  snapshot: AirQualitySnapshot;
  profile: UserLifestyleProfile;
}

const SUGGESTED_QUESTIONS = [
  "Is it safe to go jogging today?",
  "Should I send my children outside to play?",
  "How can I protect my family from winter smog?",
  "What should I do if my room smells smoky?",
  "Which mask should I use during severe pollution?",
  "Is opening windows beneficial today?",
  "How can I reduce my carbon footprint?",
  "What is the difference between PM2.5 and PM10?",
];

export default function AirBuddyModule({ snapshot, profile }: AirBuddyModuleProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-airbuddy",
      role: "assistant",
      content: `Hi! I'm **AirBuddy**, your environmental safety assistant. I see you're checking **${snapshot.location.name}** (CPCB AQI **${snapshot.aqi} — ${snapshot.category}**)${
        snapshot.isDemoData ? " [DEMO DATA]" : ""
      }. Ask me about outdoor exercise, children's play, N95 masks, indoor ventilation, or reducing emissions!`,
      timestampIso: new Date().toISOString(),
      aqiUsed: snapshot.aqi,
      isDemoData: snapshot.isDemoData,
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [showEmergency, setShowEmergency] = useState(snapshot.aqi >= 350);

  async function askQuestion(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestampIso: new Date().toISOString(),
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          snapshot,
          profile,
          history: nextMessages.slice(-8).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
      const data = await res.json();
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content:
          data.reply ||
          data.error ||
          "Sorry, I could not process that request. Please try again.",
        timestampIso: data.timestampIso || new Date().toISOString(),
        engine: data.engine,
        aqiUsed: data.aqiUsed,
        isDemoData: data.isDemoData,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            "Unable to reach AirBuddy server right now. Check your connection and try again.",
          timestampIso: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col rounded-3xl border border-emerald-900/10 bg-white shadow-sm overflow-hidden">
      {/* Chat Header */}
      <div className="border-b border-slate-100 bg-[#0F2E24] px-6 py-4 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300" aria-hidden="true">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">AirBuddy AI Assistant</h2>
              <p className="text-xs text-emerald-100/90">
                Context: {snapshot.location.city} · CPCB AQI {snapshot.aqi} ({snapshot.category}) ·{" "}
                {profile.displayName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-expanded={showEmergency}
              onClick={() => setShowEmergency((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full bg-rose-700/80 px-3 py-1 text-[11px] font-bold text-white hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
              Emergency Guide
            </button>
            {snapshot.isDemoData && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-3 py-1 text-[11px] font-bold text-amber-200 border border-amber-300/40">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                DEMO DATA Context
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Safety Notice */}
      <div className="flex items-center gap-2 border-b border-slate-100 bg-sky-50/70 px-6 py-2.5 text-[11px] text-sky-950">
        <ShieldAlert className="h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
        AirBuddy prioritizes respiratory safety and does not replace medical diagnosis. Call 108/112
        immediately for severe breathing distress.
      </div>

      {showEmergency && (
        <div
          role="region"
          aria-label="Respiratory emergency guidance"
          className="border-b border-rose-200 bg-rose-50 px-6 py-3 text-xs text-rose-950"
        >
          <p className="font-bold">Severe Pollution &amp; Breathing Distress Action Steps</p>
          <p className="mt-1">
            If someone experiences wheezing, chest tightness, rapid breathing, or dizziness: move
            indoors immediately, keep upright and calm, use prescribed rescue inhalers as directed
            by a clinician, and call <strong>108 / 112</strong> (India emergency helpline) for
            urgent medical support.
          </p>
        </div>
      )}

      {/* Quick Prompts */}
      <div className="border-b border-slate-100 bg-slate-50/70 px-6 py-3">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
          Quick Questions
        </p>
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => askQuestion(q)}
              disabled={sending}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-emerald-600 hover:text-emerald-800 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Message Feed */}
      <div
        role="log"
        aria-live="polite"
        aria-label="AirBuddy conversation history"
        className="flex-1 space-y-4 overflow-y-auto p-6 min-h-[340px] max-h-[500px]"
      >
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {m.role === "assistant" && (
              <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800" aria-hidden="true">
                <Sparkles className="h-4 w-4" />
              </div>
            )}

            <div
              className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                m.role === "user"
                  ? "bg-[#113C2E] text-white"
                  : "border border-slate-200 bg-slate-50 text-slate-800"
              }`}
            >
              {m.content}
              {m.role === "assistant" && m.engine && (
                <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                  {m.engine === "gemini" ? "Google Gemini AI" : "Grounded Safety Engine"}
                </p>
              )}
            </div>

            {m.role === "user" && (
              <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white" aria-hidden="true">
                <User className="h-4 w-4" />
              </div>
            )}
          </div>
        ))}

        {sending && (
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Loader2 className="h-4 w-4 animate-spin text-emerald-700" aria-hidden="true" />
            AirBuddy is analyzing live conditions...
          </div>
        )}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          askQuestion(input);
        }}
        className="flex items-center gap-2 border-t border-slate-100 bg-white p-4"
      >
        <label htmlFor="airbuddy-chat-input" className="sr-only">
          Ask AirBuddy a question
        </label>
        <input
          id="airbuddy-chat-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask AirBuddy anything about today's AQI, masks, windows, or family safety..."
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#113C2E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          Send
        </button>
      </form>
    </div>
  );
}
