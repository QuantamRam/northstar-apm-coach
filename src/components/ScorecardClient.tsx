"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  KeyRound,
  Loader2,
  Printer,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { SiteNavbar } from "./SiteNavbar";
import { SiteFooter } from "./SiteFooter";
import {
  INTERVIEW_STAGES,
  TRACK_META,
  type InterviewSession,
  type PillarKey,
  type Scorecard,
} from "@/lib/types";
import { getLocalSession, saveLocalSession } from "@/lib/client-storage";
import { cn, formatRelativeDate } from "@/lib/utils";

const PILLAR_ORDER: PillarKey[] = [
  "problemFraming",
  "structuredExecution",
  "metricRigor",
  "tradeoffDepth",
];

function verdictStyles(verdict: Scorecard["verdict"]) {
  if (verdict === "Strong Hire")
    return "border-emerald-200 bg-emerald-50 text-emerald-800";
  if (verdict === "Hire") return "border-sky-200 bg-sky-50 text-sky-800";
  if (verdict === "Leaning No Hire")
    return "border-amber-200 bg-amber-50 text-amber-800";
  return "border-rose-200 bg-rose-50 text-rose-800";
}

function barColor(score: number) {
  if (score >= 4.2) return "from-emerald-500 to-teal-400";
  if (score >= 3.4) return "from-indigo-600 to-sky-500";
  if (score >= 2.5) return "from-amber-500 to-orange-400";
  return "from-rose-500 to-pink-500";
}

export function ScorecardClient({
  sessionId,
  initialSession,
}: {
  sessionId: string;
  initialSession: InterviewSession | null;
}) {
  const router = useRouter();
  const [resolvedId, setResolvedId] = useState<string>(sessionId);
  const [hydrating, setHydrating] = useState<boolean>(!initialSession);
  const [session, setSession] = useState<InterviewSession | null>(initialSession);
  const [copied, setCopied] = useState(false);
  const [launchingDrill, setLaunchingDrill] = useState<string | null>(null);
  const [checkingConsistency, setCheckingConsistency] = useState(false);
  const [consistencyResult, setConsistencyResult] = useState<{
    runs: number[];
    spread: number;
    passedBar: boolean;
    engine: string;
  } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const parts = window.location.pathname.split("/").filter(Boolean);
    const tail = parts[parts.length - 1];
    if (tail && tail !== "report" && tail !== sessionId) {
      setResolvedId(tail);
    }
  }, [sessionId]);

  useEffect(() => {
    if (session) {
      saveLocalSession(session);
      setHydrating(false);
      return;
    }

    let cancelled = false;
    async function load() {
      const local = getLocalSession(resolvedId);
      if (local && !cancelled) {
        setSession(local);
        setHydrating(false);
        return;
      }

      if (resolvedId && resolvedId !== "report") {
        try {
          const res = await fetch(`/api/sessions/${encodeURIComponent(resolvedId)}`);
          if (res.ok) {
            const d = (await res.json()) as { session?: InterviewSession };
            if (d.session && !cancelled) {
              setSession(d.session);
              saveLocalSession(d.session);
            }
          }
        } catch {
          // ignore
        }
      }
      if (!cancelled) setHydrating(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [session, resolvedId]);

  const scorecard = session?.scorecard;

  async function launchDrill(promptId: string, stageIndex: number, key: string) {
    setLaunchingDrill(key);
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          promptId,
          mode: "drill",
          drillStage: stageIndex,
          candidateName: session?.candidateName || "Candidate",
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      saveLocalSession(data.session);
      router.push(`/interview/${data.session.id}`);
    } catch {
      setLaunchingDrill(null);
    }
  }

  async function runConsistencyCheck() {
    if (!session) return;
    setCheckingConsistency(true);
    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: session.id,
          consistencyCheck: true,
          sessionSnapshot: session,
        }),
      });
      const data = await res.json();
      setConsistencyResult(data);
    } catch {
      // ignore cleanly
    } finally {
      setCheckingConsistency(false);
    }
  }

  function handleCopyMarkdown() {
    if (!session || !scorecard) return;
    const lines = [
      `# Northstar Scorecard — ${session.promptTitle}`,
      `- Verdict: **${scorecard.verdict}** (${scorecard.overallScore.toFixed(1)} / 5.0)`,
      `- Track: ${TRACK_META[session.track].label}`,
      `- Evaluated: ${scorecard.engine} (temperature=${scorecard.temperature}, ${scorecard.latencyMs}ms)`,
      "",
      `## Executive Summary`,
      scorecard.executiveSummary,
      "",
      `## 4-Pillar Scores`,
      ...PILLAR_ORDER.map((k) => {
        const p = scorecard.pillars[k];
        return `- **${p.name}:** ${p.score.toFixed(1)}/5.0 (${p.band})${
          p.cappedBy ? ` — _${p.cappedBy}_` : ""
        }`;
      }),
      "",
      `## Recommended Next Drill`,
      `${scorecard.recommendedDrill.pillarName} — ${scorecard.recommendedDrill.targetStageLabel}`,
      scorecard.recommendedDrill.reason,
    ];
    navigator.clipboard?.writeText(lines.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (hydrating) {
    return (
      <div className="min-h-screen ns-app-canvas">
        <div className="pt-1">
          <SiteNavbar activePath="/dashboard" />
        </div>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <div className="ns-white-card rounded-3xl p-8">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-600" />
            <p className="mt-3 text-sm font-medium text-slate-600">
              Loading your scorecard...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!session || !scorecard) {
    return (
      <div className="min-h-screen ns-app-canvas">
        <div className="pt-1">
          <SiteNavbar activePath="/dashboard" />
        </div>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <div className="ns-white-card rounded-3xl p-8">
            <h1 className="text-xl font-bold text-slate-900">
              Scorecard not available yet
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Complete an interview and press <strong>End &amp; Grade</strong> to generate your calibrated 4-pillar scorecard.
            </p>
            <Link
              href="/practice"
              className="ns-btn-primary mt-6 inline-block rounded-full px-5 py-2.5 text-sm font-semibold"
            >
              Start a mock interview
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen ns-app-canvas">
      <div className="pt-1">
        <SiteNavbar activePath="/dashboard" />
      </div>

      <main className="mx-auto max-w-[1200px] px-4 pb-24 pt-8 sm:px-6">
        {/* Top actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-700"
          >
            <ArrowLeft className="h-4 w-4" />
            All scorecards
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="ns-btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              {copied ? (
                <>
                  <ClipboardCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Copied Markdown
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy report
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="ns-btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / PDF
            </button>
          </div>
        </div>

        {/* Hero Scorecard Summary */}
        <section className="ns-white-card mt-5 rounded-[32px] p-6 sm:p-9">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="ns-eyebrow">F4 • Calibrated 4-Pillar Scorecard</span>
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold",
                    verdictStyles(scorecard.verdict)
                  )}
                >
                  {scorecard.verdict}
                </span>
              </div>

              <h1 className="mt-4 text-[28px] font-bold leading-tight tracking-[-0.03em] text-slate-900 sm:text-[36px]">
                {session.promptTitle}
              </h1>

              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                {scorecard.executiveSummary}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 font-medium">
                  <Zap className="h-3.5 w-3.5 text-indigo-500" />
                  Graded in {scorecard.latencyMs}ms (&lt; 5s target)
                </span>
                <span className="inline-flex items-center gap-1 font-medium">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                  {scorecard.engine} • temp = {scorecard.temperature}
                </span>
                <span>{formatRelativeDate(scorecard.generatedAt)}</span>
              </div>
            </div>

            {/* Big Score Ring / Tile */}
            <div className="ns-pastel-card flex shrink-0 flex-col items-center justify-center rounded-[28px] px-9 py-7 text-center">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-indigo-800">
                Overall Bar Score
              </span>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-[52px] font-extrabold leading-none tracking-[-0.04em] text-slate-900">
                  {scorecard.overallScore.toFixed(1)}
                </span>
                <span className="text-lg font-bold text-slate-500">/ 5.0</span>
              </div>
              <span className="mt-2 rounded-full bg-white/85 px-3 py-1 text-[11px] font-bold text-indigo-700">
                {scorecard.verdict}
              </span>
            </div>
          </div>

          {/* Anti-sycophancy notes */}
          <div className="mt-6 rounded-2xl border border-indigo-100 bg-indigo-50/55 px-4 py-3.5">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-800">
              Anti-Sycophancy Calibration Notes
            </p>
            <ul className="mt-1.5 space-y-1 text-xs text-indigo-950/85">
              {scorecard.calibrationNotes.map((note, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 4-Pillar Grid */}
        <section className="mt-7 grid gap-5 md:grid-cols-2">
          {PILLAR_ORDER.map((key) => {
            const p = scorecard.pillars[key];
            const pct = Math.max(8, Math.min(100, (p.score / 5) * 100));
            return (
              <div key={key} className="ns-white-card rounded-[26px] p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-[16.5px] font-bold text-slate-900">
                      {p.name}
                    </h2>
                    <span className="mt-1 inline-block text-xs font-semibold text-slate-500">
                      {p.band}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-extrabold text-slate-900">
                      {p.score.toFixed(1)}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      {" "}
                      / 5.0
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${barColor(
                      p.score
                    )} transition-all duration-500`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {p.cappedBy && (
                  <p className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    {p.cappedBy}
                  </p>
                )}

                <p className="mt-3 text-[13.5px] leading-relaxed text-slate-700">
                  {p.rationale}
                </p>
                <p className="mt-2 text-xs text-slate-500">{p.evidenceSummary}</p>

                <div className="mt-4 rounded-2xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
                  <strong className="text-indigo-700">Next bar upgrade:</strong>{" "}
                  {p.nextStepTip}
                </div>
              </div>
            );
          })}
        </section>

        {/* Recommended Drill Plan (F5) */}
        <section className="ns-pastel-card mt-8 rounded-[30px] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                <Target className="h-3.5 w-3.5" />
                F5 • Recommended Drill Plan
              </span>
              <h2 className="mt-3 text-[24px] font-bold tracking-tight text-slate-900">
                Target your weakest pillar: {scorecard.recommendedDrill.pillarName}
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-slate-700">
                {scorecard.recommendedDrill.reason}
              </p>
              <p className="mt-2 text-xs font-semibold text-indigo-900">
                Focus: {scorecard.recommendedDrill.focusPrompt}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row lg:flex-col shrink-0 no-print">
              <button
                type="button"
                disabled={Boolean(launchingDrill)}
                onClick={() =>
                  launchDrill(
                    session.promptId,
                    scorecard.recommendedDrill.targetStage,
                    "retry"
                  )
                }
                className="ns-btn-primary inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold cursor-pointer"
              >
                {launchingDrill === "retry" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Retry {scorecard.recommendedDrill.targetStageLabel} (6m)
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={Boolean(launchingDrill)}
                onClick={() =>
                  launchDrill(
                    scorecard.recommendedDrill.drillPromptId,
                    scorecard.recommendedDrill.targetStage,
                    "sibling"
                  )
                }
                className="ns-btn-secondary inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold cursor-pointer"
              >
                {launchingDrill === "sibling" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  `Try next drill: ${scorecard.recommendedDrill.drillPromptTitle.slice(0, 34)}...`
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Hidden Context / True Root Cause Reveal (RCA & Clues) */}
        {scorecard.hiddenContextReveal && (
          <section className="ns-white-card mt-8 rounded-[30px] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="ns-eyebrow">
                  <KeyRound className="h-3.5 w-3.5" />
                  Confidential Interviewer Context Unlocked
                </span>
                <h2 className="mt-3 text-[22px] font-bold text-slate-900">
                  {scorecard.hiddenContextReveal.trueRootCause
                    ? "True Root Cause & Clue Checklist"
                    : "Hidden Constraints & Clue Checklist"}
                </h2>
              </div>
              <span className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                {
                  scorecard.hiddenContextReveal.cluesUnlocked.filter(
                    (c) => c.unlocked
                  ).length
                }{" "}
                / {scorecard.hiddenContextReveal.cluesUnlocked.length} unlocked live
              </span>
            </div>

            {scorecard.hiddenContextReveal.trueRootCause && (
              <div className="mt-4 rounded-2xl border border-indigo-200/70 bg-indigo-50/60 p-4 text-sm leading-relaxed text-indigo-950">
                <strong>True Root Cause:</strong>{" "}
                {scorecard.hiddenContextReveal.trueRootCause}
              </div>
            )}

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {scorecard.hiddenContextReveal.cluesUnlocked.map((c) => (
                <div
                  key={c.id}
                  className={cn(
                    "rounded-2xl border p-4",
                    c.unlocked
                      ? "border-emerald-200 bg-emerald-50/55"
                      : "border-slate-200 bg-slate-50/60"
                  )}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span className="text-slate-900">{c.topic}</span>
                    <span
                      className={
                        c.unlocked ? "text-emerald-700" : "text-slate-500"
                      }
                    >
                      {c.unlocked ? "✓ Discovered" : "Missed in mock"}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {c.clueText}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Quote-Level Transcript Highlights */}
        <section className="ns-white-card mt-8 rounded-[30px] p-6 sm:p-8">
          <span className="ns-eyebrow">Transcript Evidence</span>
          <h2 className="mt-3 text-[22px] font-bold text-slate-900">
            Quote-level highlights from your answers
          </h2>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {scorecard.quoteHighlights.map((qh) => (
              <div
                key={qh.id}
                className={cn(
                  "rounded-2xl border p-4",
                  qh.sentiment === "strength"
                    ? "border-emerald-200/80 bg-emerald-50/50"
                    : "border-rose-200/80 bg-rose-50/45"
                )}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1",
                      qh.sentiment === "strength"
                        ? "text-emerald-700"
                        : "text-rose-700"
                    )}
                  >
                    {qh.sentiment === "strength" ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5" />
                    )}
                    {qh.sentiment === "strength"
                      ? "What worked"
                      : "Where you lost points"}
                  </span>
                  <span className="text-slate-500">
                    Stage {qh.stage + 1}: {INTERVIEW_STAGES[qh.stage].shortLabel}
                  </span>
                </div>

                <blockquote className="mt-2.5 text-[13px] italic leading-relaxed text-slate-800">
                  “{qh.quote}”
                </blockquote>

                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {qh.annotation}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* F5 — Top 1% Answer Rewrite (Side-by-Side Comparison) */}
        <section className="ns-white-card mt-8 rounded-[30px] p-6 sm:p-8">
          <span className="ns-eyebrow">
            <Sparkles className="h-3.5 w-3.5" />
            F5 • Top 1% Answer Rewrite
          </span>
          <h2 className="mt-3 text-[24px] font-bold tracking-tight text-slate-900">
            Your Response vs. Calibrated Strong-Hire Structure
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Compare each stage side by side to see the exact framing, metrics, and tradeoffs a Strong Hire candidate hits on this prompt.
          </p>

          <div className="mt-6 space-y-4">
            {scorecard.stageComparisons.map((cmp) => (
              <div
                key={cmp.stage}
                className="overflow-hidden rounded-3xl border border-slate-200/80"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-5 py-3 border-b border-slate-200/70">
                  <span className="text-xs font-bold text-slate-900">
                    Stage {cmp.stage + 1}: {cmp.stageLabel}
                  </span>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                    Delta: {cmp.upgradeDelta}
                  </span>
                </div>

                <div className="grid divide-y divide-slate-200/70 md:grid-cols-2 md:divide-x md:divide-y-0">
                  <div className="p-5 bg-white">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Your Response
                    </p>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-slate-700">
                      {cmp.candidateSummary}
                    </p>
                  </div>
                  <div className="p-5 bg-[#f5f3ff]/55">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                      Strong-Hire Structure (4.5 / 5.0)
                    </p>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-slate-800">
                      {cmp.strongHireStructure}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Persona Adherence + 5x Consistency Audit */}
        <section className="mt-8 grid gap-5 md:grid-cols-2">
          <div className="ns-white-card rounded-[26px] p-6">
            <h3 className="text-base font-bold text-slate-900">
              AI Interviewer Persona Audit
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Verifies Agent A adhered to Northstar&apos;s &lt; 60 words &amp; ends-with-question bar.
            </p>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl bg-slate-50 p-3">
                <p className="text-xl font-extrabold text-slate-900">
                  {scorecard.personaAudit.adherenceRate}%
                </p>
                <p className="text-[11px] text-slate-500">Adherence</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3">
                <p className="text-xl font-extrabold text-slate-900">
                  {scorecard.personaAudit.turnsUnder60Words}/
                  {scorecard.personaAudit.totalInterviewerTurns}
                </p>
                <p className="text-[11px] text-slate-500">&lt; 60 words</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3">
                <p className="text-xl font-extrabold text-slate-900">
                  {scorecard.personaAudit.avgLatencyMs}ms
                </p>
                <p className="text-[11px] text-slate-500">Avg latency</p>
              </div>
            </div>
          </div>

          <div className="ns-white-card rounded-[26px] p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                5× Grader Consistency Check
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Re-grades this exact transcript 5 times (temp = 0). Bar: score spread &lt; 0.30.
              </p>

              {consistencyResult && (
                <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs">
                  <div className="flex items-center justify-between font-bold text-emerald-900">
                    <span>Runs: {consistencyResult.runs.map((r) => r.toFixed(1)).join(" • ")}</span>
                    <span>Spread: {consistencyResult.spread.toFixed(2)}</span>
                  </div>
                  <p className="mt-1 text-emerald-800">
                    {consistencyResult.passedBar
                      ? "✓ Passed < 0.30 variance target"
                      : "⚠ Exceeded 0.30 variance target"}
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={checkingConsistency}
              onClick={runConsistencyCheck}
              className="ns-btn-secondary mt-4 inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer no-print"
            >
              {checkingConsistency ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Running 5 evaluations...
                </>
              ) : (
                <>
                  <RefreshCw className="h-3.5 w-3.5" />
                  Run 5× consistency check
                </>
              )}
            </button>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
