"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Play, ShieldCheck, AlertTriangle } from "lucide-react";
import { SiteNavbar } from "./SiteNavbar";
import { SiteFooter } from "./SiteFooter";
import { ANCHORED_EXAMPLES, RUBRIC_PILLAR_DESCRIPTIONS } from "@/lib/ai/rubric";
import type { PillarKey } from "@/lib/types";
import { cn } from "@/lib/utils";

const PILLARS: PillarKey[] = [
  "problemFraming",
  "structuredExecution",
  "metricRigor",
  "tradeoffDepth",
];

interface EvalDemoResult {
  label: string;
  overall: number;
  verdict: string;
  runs: number[];
  spread: number;
  passedBar: boolean;
  notes: string[];
  guardrailTriggered?: string | null;
  engine: string;
}

export function RubricClient() {
  const [testing, setTesting] = useState<string | null>(null);
  const [result, setResult] = useState<EvalDemoResult | null>(null);

  async function runBenchmark(kind: "weak" | "strong" | "gibberish") {
    setTesting(kind);
    setResult(null);
    try {
      const sampleText =
        kind === "weak"
          ? ANCHORED_EXAMPLES.weak_2_0.excerpt
          : kind === "strong"
          ? ANCHORED_EXAMPLES.strong_4_5.excerpt
          : "idk make it cool lol";

      const createRes = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          promptId: "ps-spotify-commuters",
          mode: "drill",
          drillStage: 3,
          candidateName: "Eval Runner",
        }),
      });
      const { session } = await createRes.json();

      const respRes = await fetch("/api/interview/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: session.id,
          message: sampleText,
          inputMode: "text",
          sessionSnapshot: session,
        }),
      });
      const respData = await respRes.json();

      const [evalSingle, evalCheck] = await Promise.all([
        fetch("/api/evaluate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: respData.session.id,
            sessionSnapshot: respData.session,
          }),
        }).then((r) => r.json()),
        fetch("/api/evaluate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: respData.session.id,
            consistencyCheck: true,
            sessionSnapshot: respData.session,
          }),
        }).then((r) => r.json()),
      ]);

      // Clean up temporary benchmark session so user dashboard stays tidy
      await fetch(`/api/sessions/${session.id}`, { method: "DELETE" }).catch(
        () => {}
      );

      setResult({
        label:
          kind === "weak"
            ? "Weak 2.0 Anchor Transcript"
            : kind === "strong"
            ? "Strong Hire 4.5 Anchor Transcript"
            : "Gibberish / < 15-Word Solution Guardrail",
        overall: evalSingle.scorecard.overallScore,
        verdict: evalSingle.scorecard.verdict,
        runs: evalCheck.runs,
        spread: evalCheck.spread,
        passedBar: evalCheck.passedBar,
        notes: evalSingle.scorecard.calibrationNotes,
        guardrailTriggered:
          respData.interviewerTurn?.metadata?.guardrailTriggered ?? null,
        engine: evalSingle.scorecard.engine,
      });
    } catch {
      // ignore cleanly
    } finally {
      setTesting(null);
    }
  }

  return (
    <div className="min-h-screen ns-app-canvas">
      <div className="pt-1">
        <SiteNavbar activePath="/rubric" />
      </div>

      <main className="mx-auto max-w-[1200px] px-4 pb-24 pt-10 sm:px-6">
        <span className="ns-eyebrow">
          <ShieldCheck className="h-3.5 w-3.5" />
          Calibration &amp; AI Eval Bar
        </span>
        <h1 className="mt-4 text-[36px] font-bold leading-[1.1] tracking-[-0.03em] text-slate-900 sm:text-[44px]">
          The 4-Pillar Hiring Rubric &amp; Guardrails
        </h1>
        <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-slate-600">
          Every Northstar scorecard runs at temperature = 0 with explicit few-shot anchors and hard anti-sycophancy caps. Grader spread must stay under 0.30 across 5 identical runs.
        </p>

        {/* 4 Pillars Detail */}
        <section className="mt-9 grid gap-5 md:grid-cols-2">
          {PILLARS.map((k, idx) => {
            const p = RUBRIC_PILLAR_DESCRIPTIONS[k];
            const cardColors = [
              "ns-pastel-card",
              "ns-pastel-card-alt",
              "ns-pastel-card-cool",
              "ns-pastel-card-warm",
            ];
            return (
              <div
                key={k}
                className={`${cardColors[idx]} rounded-[26px] p-6 sm:p-7`}
              >
                <span className="rounded-full bg-white/85 px-3 py-1 text-[11px] font-bold text-indigo-700">
                  Pillar {idx + 1} of 4 • 1.0–5.0
                </span>
                <h2 className="mt-4 text-[20px] font-bold text-slate-900">
                  {p.name}
                </h2>
                <p className="mt-2 text-[14px] leading-relaxed text-slate-700">
                  {p.whatStrongLooksLike}
                </p>
                <p className="mt-4 rounded-2xl border border-white/80 bg-white/75 px-4 py-2.5 text-xs font-semibold text-amber-800">
                  Hard Cap: {p.capRule}
                </p>
              </div>
            );
          })}
        </section>

        {/* Interactive Live Eval Runner */}
        <section className="ns-white-card mt-10 rounded-[32px] p-6 sm:p-9">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <span className="ns-eyebrow">Live Eval Harness</span>
              <h2 className="mt-3 text-[26px] font-bold tracking-tight text-slate-900">
                Verify anti-sycophancy &amp; &lt; 0.30 variance live
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
                Runs the real `/api/interview/respond` guardrail and 5× `/api/evaluate` consistency loop on our anchored test transcripts.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {[
              { id: "weak" as const, label: "Test Weak 2.0 Answer" },
              { id: "strong" as const, label: "Test Strong 4.5 Answer" },
              { id: "gibberish" as const, label: "Test Gibberish (<15w)" },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                disabled={Boolean(testing)}
                onClick={() => runBenchmark(btn.id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-50",
                  btn.id === "strong" ? "ns-btn-primary" : "ns-btn-secondary"
                )}
              >
                {testing === btn.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                {btn.label}
              </button>
            ))}
          </div>

          {result && (
            <div className="mt-6 rounded-3xl border border-indigo-100 bg-indigo-50/50 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                    {result.label} • Engine: {result.engine}
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900">
                    {result.overall.toFixed(1)} / 5.0{" "}
                    <span className="text-sm font-semibold text-indigo-700">
                      ({result.verdict})
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {result.guardrailTriggered && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Agent A guardrail: {result.guardrailTriggered}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    5-run spread: {result.spread.toFixed(2)} (
                    {result.passedBar ? "Pass < 0.30" : "Fail"})
                  </span>
                </div>
              </div>

              <p className="mt-3 text-xs font-semibold text-slate-700">
                5× scores (temp=0): {result.runs.map((r) => r.toFixed(1)).join(" • ")}
              </p>

              <ul className="mt-3 space-y-1 text-xs text-slate-600">
                {result.notes.map((n, idx) => (
                  <li key={idx}>• {n}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* AI Quality Bar KPIs */}
        <section className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            {
              title: "Persona Adherence",
              kpi: "100% < 60 words",
              desc: "Server-side post-check guarantees every interviewer turn stays 2–3 crisp sentences and ends with a specific follow-up question.",
            },
            {
              title: "Latency Budgets",
              kpi: "< 1.5s turn • < 5s scorecard",
              desc: "Fast AbortController deadlines with deterministic local fallback ensure zero stalled rooms even if upstream APIs hiccup.",
            },
            {
              title: "Grader Consistency",
              kpi: "< 0.30 variance (5 runs)",
              desc: "Structured JSON schema validation, temperature=0, and hard anti-sycophancy caps keep grading repeatable across retries.",
            },
          ].map((item) => (
            <div key={item.title} className="ns-white-card rounded-[26px] p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                {item.title}
              </p>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {item.kpi}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {item.desc}
              </p>
            </div>
          ))}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
