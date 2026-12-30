"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileText,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { SiteNavbar } from "./SiteNavbar";
import { SiteFooter } from "./SiteFooter";

const NOTION_MARKDOWN = `# Northstar — Product Case Study, Discovery & PRD

**Author / Product Builder:** Ram Chandar (https://github.com/QuantamRam)
**Status:** Shipped (v1.0 MVP) | **Live App:** https://northstar-apm-coach.netlify.app
**Target Personas:** Off-Campus APM Applicants & Technical Builders Transitioning to AI PM

---

## 1. Executive Summary
Final-year graduates and early-career builders preparing for Associate Product Manager (APM) and AI PM interviews face a broken prep market: peer mocks vary wildly in calibration, paid coaching is expensive ($120–$250/hr), and generic LLM prompts ("Interview me for a PM role") flatter 500-word essays without challenging vague metrics or missing edge cases.

**Northstar** solves this with a dual-agent AI mock interview studio:
- **Agent A (Group PM Interviewer):** Enforces 5 realistic stages (Clarify → Users → Pain Points → Solutions → Metrics & Tradeoffs), holds confidential RCA root causes privately until candidates ask targeted diagnostic questions, and stays under 60 words ending in a sharp probe.
- **Agent B (Calibrated Grader):** Scores full transcripts at temperature = 0 against anchored 2.0 Weak vs. 4.5 Strong Hire benchmarks, strictly caps missing segmentation/metrics at ≤ 2.5/5, extracts verbatim quote proof, writes a stage-by-stage Strong-Hire rewrite, and launches a 1-click 6-minute drill for the candidate's weakest pillar.

---

## 2. Discovery Insights & Competitive Gap
- **Generic LLM Chat:** Sycophantic praise, allows passive 500-word dumps, never tracks guardrails or hidden root causes.
- **Peer Mocks:** Unpredictable calibration, weak metric pushback, scheduling overhead.
- **Paid Human Coaching:** High signal, but $150+/hr prevents high-frequency deliberate practice.
- **Northstar:** Always-on realistic pushback, hidden-clue diagnostic mechanics, objective 1–5 calibration, and targeted drills at zero cost.

---

## 3. Core Functional Requirements (PRD v1.0)
- **F1. Track & Difficulty Selector:** 28 curated prompts across Product Sense, RCA, Metrics & Execution, and AI Product Strategy (Consumer Growth vs. B2B SaaS) with server-stripped hidden context.
- **F2. Adaptive Probing & Anti-Ramble Persona:** 5-stage breakdown, 25m countdown timer, < 60 words per turn, pauses on < 15-word/off-topic solution turns.
- **F3. Dual-Mode Voice & Text Input:** Web Speech API + live microphone audio waveform + editable draft box + optional Whisper hook.
- **F4. Calibrated 4-Pillar Scorecard:** Problem Framing, Structured Execution, Metric Rigor & Guardrails, Tradeoff & Edge-Case Depth (1.0–5.0) + quote-level highlights.
- **F5. Top 1% Answer Rewrite & Actionable Drill:** Side-by-side comparison vs. Strong-Hire structure + 1-click 6m weakest-pillar drill.

---

## 4. Key PM Tradeoffs & Quality Bar
1. **Hard Caps Over Feel-Good Scores:** Missing metrics or segmentation strictly caps score at ≤ 2.5/5.0—protecting trust over vanity delight.
2. **Hidden Clues Kept Strictly Server-Side:** RCA prompts only unlock evidence (e.g., Android SDK v4.8.2 callback regression) when asked sharp diagnostic cuts.
3. **Dual-Agent Latency Split:** Agent A optimizes pacing (< 1.5s, < 60 words) while Agent B runs temp=0 structured JSON evaluation (< 5s).
4. **North Star Metric:** 7-Day Multi-Session Completion Rate (% of candidates completing 2+ full mocks within 7 days).
5. **Verified Eval Bar:** 100% < 60w interviewer adherence, 0.00 score spread across 5 runs (calibrated mode), weak anchor scored 1.6/5.0.`;

export function CaseStudyClient() {
  const [copied, setCopied] = useState(false);

  function copyForNotion() {
    navigator.clipboard?.writeText(NOTION_MARKDOWN);
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  }

  return (
    <div className="min-h-screen ns-app-canvas">
      <div className="pt-1">
        <SiteNavbar activePath="/case-study" />
      </div>

      <main className="mx-auto max-w-[1140px] px-4 pb-24 pt-10 sm:px-6">
        {/* Hero Header */}
        <section className="ns-white-card rounded-[32px] p-7 sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="ns-eyebrow">
                  <FileText className="h-3.5 w-3.5" />
                  Product Case Study, Discovery &amp; PRD
                </span>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                  Shipped • v1.0 MVP
                </span>
              </div>

              <h1 className="mt-4 text-[34px] font-bold leading-[1.1] tracking-[-0.03em] text-slate-900 sm:text-[44px]">
                Northstar: Replacing Sycophantic AI Mock Chats with Calibrated Group-PM Pushback
              </h1>

              <p className="mt-4 text-[15.5px] leading-relaxed text-slate-600">
                Built by <strong className="text-slate-900">Ram Chandar</strong> as a full-stack AI Product Management portfolio flagship—combining user discovery, competitive teardown, an anti-sycophancy eval harness, and production Next.js execution.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
                <span className="rounded-full bg-slate-100 px-3 py-1">
                  North Star: 7-Day Multi-Session Completion
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1">
                  28 Curated Prompts • 4 Tracks
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1">
                  0.00 Variance Eval Bar
                </span>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col">
              <button
                type="button"
                onClick={copyForNotion}
                className="ns-btn-primary inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold cursor-pointer"
              >
                {copied ? (
                  <>
                    <ClipboardCheck className="h-4 w-4" />
                    Copied Notion Markdown
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy Case Study for Notion
                  </>
                )}
              </button>

              <Link
                href="/practice"
                className="ns-btn-secondary inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold"
              >
                Try Live Product
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              <a
                href="https://github.com/QuantamRam/northstar-apm-coach/blob/main/docs/CASE_STUDY_AND_PRD.md"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1 text-xs font-semibold text-indigo-700 hover:underline pt-1"
              >
                View full doc on GitHub
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </section>

        {/* 1. Problem & Competitive Teardown */}
        <section className="mt-8 grid gap-5 lg:grid-cols-2">
          <div className="ns-pastel-card rounded-[28px] p-7">
            <span className="rounded-full bg-white/85 px-3 py-1 text-[11px] font-bold text-indigo-700">
              01 • Problem &amp; Discovery
            </span>
            <h2 className="mt-4 text-[22px] font-bold text-slate-900">
              Why candidates fail despite “practicing” with AI
            </h2>
            <p className="mt-2.5 text-[14px] leading-relaxed text-slate-700">
              Aspiring APMs and engineers pivoting into AI PM struggle to get calibrated practice. Generic LLM chats suffer from structural <strong>sycophancy bias</strong>—rewarding long unstructured essays with generic praise while letting vague metrics (“improve engagement”) pass unchecked.
            </p>
            <div className="mt-5 space-y-2.5">
              {[
                "Off-Campus APM Applicant: Needs strict time-boxed stages (Clarify → Users → Pain → MVP → Metrics) to break rambling habits.",
                "Technical Builder → AI PM: Needs pushback on p95 latency budgets, offline golden evals, RAG failure modes, and human-in-the-loop fallbacks.",
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-white/85 bg-white/80 p-3.5 text-xs leading-relaxed text-slate-700"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="ns-white-card rounded-[28px] p-7">
            <span className="ns-eyebrow">02 • Competitive Teardown</span>
            <h2 className="mt-3.5 text-[22px] font-bold text-slate-900">
              Positioning against existing prep options
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="pb-2.5 pr-3 font-bold">Capability</th>
                    <th className="pb-2.5 px-2 font-semibold">Generic LLM</th>
                    <th className="pb-2.5 px-2 font-semibold">Peer Mocks</th>
                    <th className="pb-2.5 pl-2 font-bold text-indigo-700">Northstar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold">Pushes back under 60w</td>
                    <td className="py-2.5 px-2 text-rose-600">No (essays)</td>
                    <td className="py-2.5 px-2 text-amber-600">Varies</td>
                    <td className="py-2.5 pl-2 font-bold text-emerald-700">Yes (100%)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold">Hidden-clue RCA logs</td>
                    <td className="py-2.5 px-2 text-rose-600">Spoils early</td>
                    <td className="py-2.5 px-2 text-amber-600">Rarely prepped</td>
                    <td className="py-2.5 pl-2 font-bold text-emerald-700">Server-gated</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold">Anti-sycophancy rubric</td>
                    <td className="py-2.5 px-2 text-rose-600">Flatters</td>
                    <td className="py-2.5 px-2 text-amber-600">Subjective</td>
                    <td className="py-2.5 pl-2 font-bold text-emerald-700">Hard caps ≤2.5</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold">Strong-Hire rewrite + drill</td>
                    <td className="py-2.5 px-2 text-rose-600">Manual</td>
                    <td className="py-2.5 px-2 text-rose-600">No</td>
                    <td className="py-2.5 pl-2 font-bold text-emerald-700">1-click 6m drill</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold">Cost &amp; Availability</td>
                    <td className="py-2.5 px-2">24/7</td>
                    <td className="py-2.5 px-2">Scheduling lag</td>
                    <td className="py-2.5 pl-2 font-bold text-emerald-700">Free 24/7</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 3. PRD Specification */}
        <section className="ns-white-card mt-8 rounded-[30px] p-7 sm:p-9">
          <span className="ns-eyebrow">
            <Layers className="h-3.5 w-3.5" />
            03 • Product Requirements Document (PRD v1.0)
          </span>
          <h2 className="mt-3.5 text-[26px] font-bold tracking-tight text-slate-900">
            Shipped Functional Spec &amp; Non-Functional Guardrails
          </h2>

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                id: "F1 (P0)",
                title: "Track & Difficulty Selector",
                spec: "28 curated prompts across Product Sense, RCA, Metrics, and AI Strategy (Consumer Growth vs. B2B SaaS) with hidden interviewer clues stripped from client payloads.",
              },
              {
                id: "F2 (P0)",
                title: "Dual-Agent Adaptive Probing",
                spec: "Breaks mocks into 5 stages with a 25m timer. Agent A stays strictly 2–3 sentences (<60w), never reveals answers prematurely, and challenges vague metric claims.",
              },
              {
                id: "F3 (P1)",
                title: "Dual-Mode Voice & Text Input",
                spec: "Web Speech API live transcription + real Web Audio AnalyserNode waveform + editable draft box before submit + optional Whisper endpoint.",
              },
              {
                id: "F4 (P0)",
                title: "Calibrated 4-Pillar Scorecard",
                spec: "Agent B scores Framing, Execution, Metric Rigor, and Tradeoffs (1.0–5.0) in strict JSON with verbatim candidate quote highlights.",
              },
              {
                id: "F5 (P1)",
                title: "Top 1% Rewrite & Drill Plan",
                spec: "Side-by-side comparison (Your Response vs. Strong-Hire Structure) plus a 1-click 6m focused drill targeting the lowest-scoring pillar.",
              },
              {
                id: "NFRs",
                title: "Guardrails & Latency Bar",
                spec: "Gibberish/<15w pause guardrail on solution stages; <1.5s interviewer turn; <5s scorecard; <0.30 score variance across 5 temp=0 runs.",
              },
            ].map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/55 p-5"
              >
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10.5px] font-bold text-indigo-700">
                  {item.id}
                </span>
                <h3 className="mt-2.5 text-[15.5px] font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {item.spec}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Founder-Level PM Tradeoffs */}
        <section className="mt-8 grid gap-5 md:grid-cols-2">
          <div className="ns-pastel-card-alt rounded-[28px] p-7">
            <span className="rounded-full bg-white/85 px-3 py-1 text-[11px] font-bold text-indigo-700">
              04 • Key Product Decisions
            </span>
            <h2 className="mt-4 text-[22px] font-bold text-slate-900">
              Deliberate Tradeoffs Made in v1.0
            </h2>
            <ul className="mt-4 space-y-3 text-xs leading-relaxed text-slate-700">
              <li>
                <strong>1. Hard rubric caps over feel-good retention:</strong> Capping missing metrics/segmentation at ≤ 2.5 risks bruising egos on session 1, but builds real trust and drives repeat return rate.
              </li>
              <li>
                <strong>2. Decoupled Agent A &amp; Agent B:</strong> Keeping live probing lightweight (&lt; 60 words, &lt; 1.5s) preserves voice-room pacing while running heavy temp=0 rubric grading once at the end.
              </li>
              <li>
                <strong>3. Zero-key deterministic fallback:</strong> Any recruiter can test every flow instantly with zero API setup, while OpenAI/Gemini/Whisper plug in seamlessly via environment variables.
              </li>
              <li>
                <strong>4. Editable voice draft before submit:</strong> Raw speech-to-text makes typos on PM jargon (p95, DAU, LTV); letting users review spoken transcripts avoids unfair grading penalties.
              </li>
            </ul>
          </div>

          <div className="ns-white-card rounded-[28px] p-7">
            <span className="ns-eyebrow">
              <TrendingUp className="h-3.5 w-3.5" />
              05 • Verified Eval Bar &amp; Metrics
            </span>
            <h2 className="mt-3.5 text-[22px] font-bold text-slate-900">
              Outcome &amp; Quality Verification
            </h2>
            <div className="mt-4 space-y-2.5 text-xs">
              {[
                ["North Star Metric", "7-Day Multi-Session Completion (2+ mocks/wk)"],
                ["Persona Word-Cap Adherence", "100% turns ≤ 60 words ending with '?'"],
                ["5× Grader Consistency Spread", "0.00 variance (target < 0.30, temp=0)"],
                ["Weak 2.0 Anchor Calibration", "1.6 / 5.0 overall • Metrics capped at 1.5"],
                ["AI PM Missing Evals Cap", "Tradeoff Depth capped at 1.5 / 5.0"],
                ["Hidden-Clue Security", "0 leaked root causes in public /api/prompts"],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5"
                >
                  <span className="font-semibold text-slate-700">{k}</span>
                  <span className="font-bold text-indigo-700 text-right">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. CTA Footer */}
        <section className="ns-pastel-card-cool mt-8 flex flex-col items-start justify-between gap-4 rounded-[28px] p-7 sm:flex-row sm:items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-800">
              <ShieldCheck className="h-4 w-4" />
              Verify it live right now
            </p>
            <h3 className="mt-1.5 text-xl font-bold text-slate-900">
              Test the Weak 2.0 vs. Strong 4.5 calibration or run the Android SDK RCA case.
            </h3>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/rubric"
              className="ns-btn-secondary inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Run Live Eval Harness
            </Link>
            <Link
              href="/practice?prompt=rca-android-sdk-checkout"
              className="ns-btn-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold"
            >
              <Target className="h-3.5 w-3.5" />
              Try RCA Case
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
