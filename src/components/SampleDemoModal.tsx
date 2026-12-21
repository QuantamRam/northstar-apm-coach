"use client";

import Link from "next/link";
import { X, ArrowRight, CheckCircle2, AlertTriangle, Bot, User } from "lucide-react";

const SAMPLE_EXCHANGE = [
  {
    role: "interviewer" as const,
    stage: "Stage 1 of 5 • Clarify",
    badge: "Hidden-Clue Mode",
    text: "Our checkout completion rate dropped 18% starting Tuesday at 2 PM UTC. I hold the diagnostic logs—what do you want to verify first?",
  },
  {
    role: "candidate" as const,
    stage: "Stage 1 of 5 • Clarify",
    text: "First, is this a sudden step-change or gradual trend, are logging events intact, and how does conversion split across iOS, Android, and Web?",
  },
  {
    role: "interviewer" as const,
    stage: "Stage 2 of 5 • Users",
    badge: "Clue Unlocked: Platform Breakdown",
    text: "Logging is intact and iOS/Web are flat (±0.4%). The entire drop is isolated to Android 12–13 devices. Which release or funnel step do you slice next?",
  },
  {
    role: "candidate" as const,
    stage: "Stage 2 of 5 • Users",
    text: "Did an Android SDK release or payments rollout ship near Tuesday 1:40 PM UTC? Let's also check cart, address, and final OTP/3DS callback drop-offs.",
  },
  {
    role: "interviewer" as const,
    stage: "Stage 3 of 5 • Root Cause",
    badge: "Clue Unlocked: Releases & Funnel",
    text: "Android v4.8.2 bumped the payments SDK at 1:40 PM UTC, hanging right after 3DS/UPI redirects. What immediate mitigation and guardrail metrics do you run?",
  },
];

export function SampleDemoModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Sample mock interview walkthrough"
    >
      <div className="ns-white-card relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-7">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close demo modal"
          className="sticky float-right top-0 rounded-full border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <span className="ns-eyebrow">Interactive Transcript Walkthrough</span>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
          See how Northstar probes hidden RCA clues
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          Unlike generic LLM chats, Agent A stays under 60 words per turn, never gives away the Android SDK root cause early, and unlocks evidence only when you ask sharp questions.
        </p>

        <div className="mt-5 space-y-3">
          {SAMPLE_EXCHANGE.map((turn, idx) => (
            <div
              key={idx}
              className={`rounded-2xl border p-4 ${
                turn.role === "interviewer"
                  ? "border-indigo-100 bg-[#f4f2ff]"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                  {turn.role === "interviewer" ? (
                    <Bot className="h-3.5 w-3.5 text-indigo-600" />
                  ) : (
                    <User className="h-3.5 w-3.5 text-emerald-600" />
                  )}
                  {turn.role === "interviewer" ? "Northstar Agent (Group PM)" : "Candidate"}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">{turn.stage}</span>
                  {"badge" in turn && turn.badge && (
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10.5px] font-semibold text-indigo-700 border border-indigo-100">
                      {turn.badge}
                    </span>
                  )}
                </div>
              </div>
              <p className="text-[13.5px] leading-relaxed text-slate-700">
                {turn.text}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/70 p-3.5">
            <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              Strong Hire Signal Unlocked
            </p>
            <p className="mt-1 text-xs leading-relaxed text-emerald-900/80">
              Isolated OS platform before theorizing, tied timeline to v4.8.2 release log, and named callback hang precisely.
            </p>
          </div>
          <div className="rounded-2xl border border-amber-200/70 bg-amber-50/70 p-3.5">
            <p className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
              <AlertTriangle className="h-4 w-4" />
              Anti-Sycophancy Cap Rule
            </p>
            <p className="mt-1 text-xs leading-relaxed text-amber-900/80">
              Skipping double-charge guardrails or skipping rollback verification caps Metric Rigor at ≤ 2.5 / 5.0.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="ns-btn-secondary rounded-full px-4 py-2 text-sm font-semibold cursor-pointer"
          >
            Close
          </button>
          <Link
            href="/practice?prompt=rca-android-sdk-checkout"
            onClick={onClose}
            className="ns-btn-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-semibold"
          >
            Run this exact RCA case
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
