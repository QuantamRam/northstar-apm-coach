"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { NorthstarLogo } from "./NorthstarLogo";

export function SiteFooter() {
  const [engineLabel, setEngineLabel] = useState<string>("Checking engine...");

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d: { engine?: string; promptCount?: number }) => {
        if (d.engine === "openai") setEngineLabel("Live OpenAI + Whisper ready");
        else if (d.engine === "gemini") setEngineLabel("Live Gemini 2.5 Flash ready");
        else setEngineLabel("Calibrated Local Engine active");
      })
      .catch(() => setEngineLabel("Ready"));
  }, []);

  return (
    <footer className="border-t border-indigo-100/70 bg-white/70 px-4 py-12 backdrop-blur-sm sm:px-6 no-print">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div className="space-y-3">
          <NorthstarLogo href="/" />
          <p className="max-w-sm text-sm leading-relaxed text-slate-600">
            Structured AI mock interviews for aspiring Associate Product Managers and AI PM builders—anchored to a strict 4-pillar hiring rubric.
          </p>
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50/70 px-3 py-1 text-xs font-medium text-indigo-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {engineLabel}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-x-12 gap-y-3 text-sm sm:grid-cols-3">
          <Link href="/practice" className="text-slate-600 hover:text-indigo-700">
            Prompt Bank (28)
          </Link>
          <Link href="/practice?track=product-sense" className="text-slate-600 hover:text-indigo-700">
            Product Sense
          </Link>
          <Link href="/rubric" className="text-slate-600 hover:text-indigo-700">
            4-Pillar Rubric
          </Link>
          <Link href="/practice?track=rca" className="text-slate-600 hover:text-indigo-700">
            Hidden-Clue RCA
          </Link>
          <Link href="/practice?track=metrics" className="text-slate-600 hover:text-indigo-700">
            Metrics & Execution
          </Link>
          <Link href="/dashboard" className="text-slate-600 hover:text-indigo-700">
            Scorecard History
          </Link>
          <Link href="/practice?track=ai-strategy" className="text-slate-600 hover:text-indigo-700">
            AI Product Strategy
          </Link>
          <Link href="/case-study" className="text-slate-600 hover:text-indigo-700">
            Case Study &amp; PRD
          </Link>
          <Link href="/api/health" className="text-slate-600 hover:text-indigo-700">
            API Status
          </Link>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-[1200px] flex-col items-start justify-between gap-2 border-t border-slate-200/60 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
        <span>Northstar v1.0 MVP — Q1 Portfolio Build</span>
        <span>Calibrated anti-sycophancy rubric • &lt; 60 words/turn • temp = 0 evaluation</span>
      </div>
    </footer>
  );
}
