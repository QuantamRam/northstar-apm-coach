"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Clock,
  Cpu,
  KeyRound,
  Layers,
  Loader2,
  Search,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  COMPANY_STYLE_LABELS,
  DIFFICULTY_LABELS,
  INTERVIEW_STAGES,
  TRACK_META,
  type CompanyStyle,
  type DifficultyLevel,
  type InterviewStageIndex,
  type InterviewTrack,
  type PublicPrompt,
} from "@/lib/types";
import { loadLocalSessions, loadProfile, saveLocalSession } from "@/lib/client-storage";
import { cn } from "@/lib/utils";

const TRACK_ICONS = {
  "product-sense": Layers,
  rca: Target,
  metrics: TrendingUp,
  "ai-strategy": Cpu,
};

export function PracticeCatalogClient({
  prompts,
}: {
  prompts: PublicPrompt[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialTrack = (searchParams.get("track") as InterviewTrack | "all") || "all";
  const initialPromptId = searchParams.get("prompt");
  const initialDrillStage = searchParams.get("drillStage");

  const [track, setTrack] = useState<InterviewTrack | "all">(
    ["product-sense", "rca", "metrics", "ai-strategy"].includes(initialTrack)
      ? initialTrack
      : "all"
  );
  const [companyStyle, setCompanyStyle] = useState<CompanyStyle | "all">("all");
  const [difficulty, setDifficulty] = useState<DifficultyLevel | "all">("all");
  const [query, setQuery] = useState("");
  const [selectedPromptId, setSelectedPromptId] = useState<string | null>(
    initialPromptId
  );
  const [mode, setMode] = useState<"full" | "drill">(
    initialDrillStage !== null ? "drill" : "full"
  );
  const [drillStage, setDrillStage] = useState<InterviewStageIndex>(
    initialDrillStage !== null && !Number.isNaN(Number(initialDrillStage))
      ? (Math.min(4, Math.max(0, Number(initialDrillStage))) as InterviewStageIndex)
      : 4
  );
  const [launchingId, setLaunchingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [completedPromptIds, setCompletedPromptIds] = useState<Set<string>>(
    new Set()
  );

  useEffect(() => {
    const sessions = loadLocalSessions();
    const done = new Set<string>();
    for (const s of sessions) {
      if (s.status === "completed") done.add(s.promptId);
    }
    setCompletedPromptIds(done);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return prompts.filter((p) => {
      if (track !== "all" && p.track !== track) return false;
      if (companyStyle !== "all" && p.companyStyle !== companyStyle) return false;
      if (difficulty !== "all" && p.difficulty !== difficulty) return false;
      if (q) {
        const hit =
          p.title.toLowerCase().includes(q) ||
          p.promptStatement.toLowerCase().includes(q) ||
          p.companyArchetype.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [prompts, track, companyStyle, difficulty, query]);

  const featuredPrompt = useMemo(() => {
    if (!selectedPromptId) return null;
    return prompts.find((p) => p.id === selectedPromptId) ?? null;
  }, [prompts, selectedPromptId]);

  async function startSession(
    promptId: string,
    sessionMode: "full" | "drill" = mode,
    stage: InterviewStageIndex = drillStage
  ) {
    setErrorMsg(null);
    setLaunchingId(promptId);
    try {
      const profile = loadProfile();
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          promptId,
          mode: sessionMode,
          drillStage: sessionMode === "drill" ? stage : undefined,
          candidateName: profile?.name || "Candidate",
        }),
      });
      if (!res.ok) {
        throw new Error("Could not start session.");
      }
      const data = await res.json();
      saveLocalSession(data.session);
      router.push(`/interview/${data.session.id}`);
    } catch {
      setErrorMsg("Unable to launch interview room right now. Please try again.");
      setLaunchingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-20 pt-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <span className="ns-eyebrow">
            <Sparkles className="h-3.5 w-3.5" />
            F1 • Track &amp; Difficulty Selector
          </span>
          <h1 className="mt-4 text-[36px] font-bold leading-[1.1] tracking-[-0.03em] text-slate-900 sm:text-[44px]">
            Choose your mock interview track
          </h1>
          <p className="mt-2.5 max-w-2xl text-[15.5px] leading-relaxed text-slate-600">
            Browse {prompts.length} curated APM &amp; AI PM prompts. Hidden interviewer context and RCA root causes remain locked on the server until unlocked by your questions or revealed post-scorecard.
          </p>
        </div>

        {/* Mode switch: Full 25m vs Focused Stage Drill */}
        <div className="ns-white-card inline-flex flex-wrap items-center gap-1 rounded-full p-1.5 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setMode("full")}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer",
              mode === "full"
                ? "ns-btn-primary text-white"
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            Full 25m Mock (5 stages)
          </button>
          <button
            type="button"
            onClick={() => setMode("drill")}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer",
              mode === "drill"
                ? "ns-btn-primary text-white"
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            6m Stage Drill
          </button>
        </div>
      </div>

      {/* Stage Drill Selector */}
      {mode === "drill" && (
        <div className="ns-pastel-card mt-6 flex flex-wrap items-center gap-2 rounded-3xl px-5 py-4">
          <span className="mr-2 text-xs font-bold uppercase tracking-wider text-indigo-900">
            Target Drill Stage:
          </span>
          {INTERVIEW_STAGES.map((s) => (
            <button
              key={s.index}
              type="button"
              onClick={() => setDrillStage(s.index)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                drillStage === s.index
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-white/80 text-slate-700 hover:bg-white"
              )}
            >
              {s.index + 1}. {s.shortLabel}
            </button>
          ))}
        </div>
      )}

      {/* Pre-selected prompt banner (e.g. from Hero card or Drill CTA) */}
      {featuredPrompt && (
        <div className="ns-pastel-card-alt mt-6 flex flex-col items-start justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
              Ready to launch
            </span>
            <h2 className="mt-2 text-lg font-bold text-slate-900">
              {featuredPrompt.title}
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-700">
              {featuredPrompt.promptStatement}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedPromptId(null)}
              className="rounded-full bg-white/80 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-white cursor-pointer"
            >
              Dismiss
            </button>
            <button
              type="button"
              disabled={launchingId === featuredPrompt.id}
              onClick={() => startSession(featuredPrompt.id, mode, drillStage)}
              className="ns-btn-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold cursor-pointer"
            >
              {launchingId === featuredPrompt.id ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Start {mode === "drill" ? "drill" : "mock"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="ns-white-card mt-8 rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-4">
          {/* Track pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTrack("all")}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                track === "all"
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-300"
              )}
            >
              All Tracks ({prompts.length})
            </button>
            {(Object.keys(TRACK_META) as InterviewTrack[]).map((t) => {
              const Icon = TRACK_ICONS[t];
              const count = prompts.filter((p) => p.track === t).length;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTrack(t)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                    track === t
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-300"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {TRACK_META[t].shortLabel} ({count})
                </button>
              );
            })}
          </div>

          {/* Search + Style + Difficulty */}
          <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search prompts (e.g. Android SDK, RAG, Spotify, guardrails)..."
                className="w-full rounded-full border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-indigo-400 focus:bg-white"
              />
            </div>

            <select
              aria-label="Filter by company style"
              value={companyStyle}
              onChange={(e) =>
                setCompanyStyle(e.target.value as CompanyStyle | "all")
              }
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-400 cursor-pointer"
            >
              <option value="all">All company styles</option>
              <option value="consumer-growth">Consumer Growth</option>
              <option value="b2b-saas">B2B SaaS</option>
            </select>

            <select
              aria-label="Filter by difficulty"
              value={difficulty}
              onChange={(e) =>
                setDifficulty(e.target.value as DifficultyLevel | "all")
              }
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-400 cursor-pointer"
            >
              <option value="all">All difficulties</option>
              <option value="apm-entry">APM Entry</option>
              <option value="senior-apm">Senior APM / AI PM</option>
              <option value="bar-raiser">Bar Raiser</option>
            </select>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* Results count */}
      <div className="mt-6 flex items-center justify-between text-xs font-medium text-slate-500">
        <span>
          Showing <strong className="text-slate-800">{filtered.length}</strong>{" "}
          prompt{filtered.length === 1 ? "" : "s"}
        </span>
        {(track !== "all" ||
          companyStyle !== "all" ||
          difficulty !== "all" ||
          query) && (
          <button
            type="button"
            onClick={() => {
              setTrack("all");
              setCompanyStyle("all");
              setDifficulty("all");
              setQuery("");
            }}
            className="font-semibold text-indigo-600 hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Prompt Cards Grid */}
      {filtered.length === 0 ? (
        <div className="ns-white-card mt-5 rounded-3xl p-12 text-center">
          <p className="text-base font-bold text-slate-900">No matching prompts</p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing a track or search filter to see all {prompts.length} prompts.
          </p>
        </div>
      ) : (
        <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((prompt) => {
            const Icon = TRACK_ICONS[prompt.track];
            const isCompleted = completedPromptIds.has(prompt.id);
            const isLoading = launchingId === prompt.id;

            return (
              <article
                key={prompt.id}
                className="ns-white-card flex flex-col justify-between rounded-[26px] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_20px_44px_rgba(79,70,229,0.1)]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-indigo-100 bg-indigo-50/80 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                      <Icon className="h-3 w-3" />
                      {TRACK_META[prompt.track].shortLabel}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {isCompleted && (
                        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700">
                          Practiced
                        </span>
                      )}
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10.5px] font-bold",
                          prompt.difficulty === "bar-raiser"
                            ? "bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-100"
                            : prompt.difficulty === "senior-apm"
                            ? "bg-sky-50 text-sky-700 border border-sky-100"
                            : "bg-slate-100 text-slate-600"
                        )}
                      >
                        {DIFFICULTY_LABELS[prompt.difficulty]}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-3.5 text-[16.5px] font-bold leading-snug text-slate-900">
                    {prompt.title}
                  </h3>

                  <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-slate-600">
                    {prompt.promptStatement}
                  </p>

                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-slate-100/90 px-2.5 py-0.5 text-[10.5px] font-medium text-slate-600">
                      {COMPANY_STYLE_LABELS[prompt.companyStyle]}
                    </span>
                    {prompt.hasHiddenRootCause && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/80 bg-amber-50 px-2.5 py-0.5 text-[10.5px] font-semibold text-amber-800">
                        <KeyRound className="h-2.5 w-2.5" />
                        {prompt.clueCount} hidden clues
                      </span>
                    )}
                    {prompt.tags
                      .filter(
                        (tag) =>
                          tag.toLowerCase() !==
                          COMPANY_STYLE_LABELS[prompt.companyStyle].toLowerCase()
                      )
                      .slice(0, 1)
                      .map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-slate-50 border border-slate-200/80 px-2.5 py-0.5 text-[10.5px] font-medium text-slate-500"
                        >
                          {tag}
                        </span>
                      ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                  <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-slate-500">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    {mode === "drill" ? "6m drill" : `${prompt.durationMinutes}m mock`}
                  </span>

                  <button
                    type="button"
                    disabled={Boolean(launchingId)}
                    onClick={() => startSession(prompt.id, mode, drillStage)}
                    className="ns-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Starting
                      </>
                    ) : (
                      <>
                        {mode === "drill" ? "Start drill" : "Start mock"}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
