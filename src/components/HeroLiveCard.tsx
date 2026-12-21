"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Bot, Clock, Mic, UserRound } from "lucide-react";

const SAMPLE_STAGES = [
  {
    track: "Product Sense Interview",
    stage: "Stage 4 of 5 • Metrics Probe",
    candidateLabel: "Responding",
    agentLabel: "Probing",
    promptId: "ps-spotify-commuters",
    quote:
      "\"You mentioned 'improve engagement'—which exact North Star metric and guardrail would you track before shipping?\"",
  },
  {
    track: "Root Cause Analysis",
    stage: "Stage 2 of 5 • Hidden Clue",
    candidateLabel: "Diagnosing",
    agentLabel: "Clue Ready",
    promptId: "rca-android-sdk-checkout",
    quote:
      "\"iOS and Web conversion are flat. Only Android 12–13 dipped after Tuesday 1:40 PM UTC—which release log do you check next?\"",
  },
  {
    track: "AI Product Strategy",
    stage: "Stage 4 of 5 • Evals & Latency",
    candidateLabel: "Scoping MVP",
    agentLabel: "Listening",
    promptId: "ai-clinical-note-copilot",
    quote:
      "\"That covers the SOAP UI, not clinical risk. What p95 latency target, eval metric, and negation failure mode gate rollout?\"",
  },
];

export function HeroLiveCard() {
  const [index, setIndex] = useState(0);
  const current = SAMPLE_STAGES[index];

  return (
    <div className="relative mx-auto w-full max-w-[445px]">
      {/* Subtle aura behind card matching Screenshot 1 */}
      <div
        className="pointer-events-none absolute -inset-6 rounded-[40px] opacity-80 blur-3xl"
        style={{
          background:
            "radial-gradient(circle at 70% 25%, rgba(165, 216, 255, 0.65), transparent 55%), radial-gradient(circle at 25% 75%, rgba(203, 194, 255, 0.55), transparent 58%)",
        }}
        aria-hidden="true"
      />

      <div className="relative rounded-[28px] border border-white/90 bg-white/96 p-5 shadow-[0_28px_65px_rgba(79,70,229,0.13),0_4px_14px_rgba(15,23,42,0.04)] backdrop-blur-xl sm:p-6">
        {/* Card header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#3b82f6] to-[#2563eb] text-xs font-extrabold tracking-tight text-white shadow-[0_6px_16px_rgba(37,99,235,0.3)]">
              AI
            </div>
            <div>
              <p className="text-[14px] font-bold leading-tight text-slate-900">
                {current.track}
              </p>
              <p className="mt-0.5 text-[11.5px] font-medium text-slate-500">
                {current.stage}
              </p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50/90 px-2.5 py-1 text-[11px] font-semibold text-indigo-700">
            <span className="ns-pulse-dot h-1.5 w-1.5 rounded-full bg-indigo-600" />
            Recording
          </span>
        </div>

        {/* Two side-by-side participant tiles matching Screenshot 1 */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-slate-100 bg-[#f0f4fd] p-3">
            <div className="flex items-center justify-between gap-1 text-[10.5px]">
              <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Candidate
              </span>
              <span className="font-medium text-slate-400">
                {current.candidateLabel}
              </span>
            </div>
            <div className="flex h-[82px] items-center justify-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border-[2.2px] border-slate-500/80 text-slate-600">
                <UserRound className="h-6 w-6 stroke-[2]" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-indigo-100/70 bg-[#f2efff] p-3">
            <div className="flex items-center justify-between gap-1 text-[10.5px]">
              <span className="inline-flex items-center gap-1 font-semibold text-indigo-900">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                Northstar Agent
              </span>
              <span className="font-medium text-indigo-500">
                {current.agentLabel}
              </span>
            </div>
            <div className="flex h-[82px] items-center justify-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100/80 text-indigo-600">
                <Bot className="h-7 w-7 stroke-[2]" />
              </div>
            </div>
          </div>
        </div>

        {/* Quoted live prompt */}
        <div className="mt-4 min-h-[68px] rounded-2xl border border-slate-100 bg-slate-50/60 px-4 py-3">
          <p className="text-[12.5px] leading-relaxed text-slate-700">
            {current.quote}
          </p>
        </div>

        {/* Bottom bar matching Screenshot 1 */}
        <div className="mt-4 flex items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 text-[11.5px] font-medium text-slate-500">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            <span>
              Avg. session:{" "}
              <strong className="font-semibold text-slate-800">25m</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Cycle sample prompt dots */}
            <div className="mr-1 flex items-center gap-1.5">
              {SAMPLE_STAGES.map((item, idx) => (
                <button
                  key={item.promptId}
                  type="button"
                  onClick={() => setIndex(idx)}
                  aria-label={`Preview ${item.track}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === index
                      ? "w-4 bg-indigo-600"
                      : "w-1.5 bg-slate-200 hover:bg-indigo-300"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % SAMPLE_STAGES.length)}
              title="Cycle live interviewer prompt"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600 transition-colors cursor-pointer"
            >
              <Mic className="h-4 w-4" />
            </button>

            <Link
              href={`/practice?prompt=${current.promptId}`}
              title="Try this prompt in live room"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#4f46e5] to-[#0ea5e9] text-white shadow-[0_8px_18px_rgba(79,70,229,0.3)] hover:scale-105 transition-transform"
            >
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
