"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Flame,
  Plus,
  Trash2,
} from "lucide-react";
import { SiteNavbar } from "./SiteNavbar";
import { SiteFooter } from "./SiteFooter";
import {
  PILLAR_LABELS,
  TRACK_META,
  type InterviewSession,
  type PillarKey,
} from "@/lib/types";
import { deleteLocalSession, loadLocalSessions } from "@/lib/client-storage";
import { formatRelativeDate } from "@/lib/utils";

const PILLARS: PillarKey[] = [
  "problemFraming",
  "structuredExecution",
  "metricRigor",
  "tradeoffDepth",
];

export function DashboardClient({ totalPrompts }: { totalPrompts: number }) {
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const local = loadLocalSessions();
    setSessions(local);
    // Also merge any server-persisted sessions
    fetch("/api/sessions")
      .then((r) => r.json())
      .then((d: { sessions?: InterviewSession[] }) => {
        if (!Array.isArray(d.sessions)) return;
        const map = new Map<string, InterviewSession>();
        for (const s of [...local, ...d.sessions]) {
          const prev = map.get(s.id);
          if (!prev || new Date(s.updatedAt) > new Date(prev.updatedAt)) {
            map.set(s.id, s);
          }
        }
        setSessions(
          Array.from(map.values()).sort(
            (a, b) =>
              new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          )
        );
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, []);

  const stats = useMemo(() => {
    const completed = sessions.filter((s) => s.status === "completed" && s.scorecard);
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const last7DaysCompleted = completed.filter(
      (s) => new Date(s.completedAt || s.updatedAt).getTime() >= weekAgo
    ).length;

    const avgOverall =
      completed.length > 0
        ? completed.reduce((a, s) => a + (s.scorecard?.overallScore ?? 0), 0) /
          completed.length
        : 0;

    const pillarAvgs: Record<PillarKey, number> = {
      problemFraming: 0,
      structuredExecution: 0,
      metricRigor: 0,
      tradeoffDepth: 0,
    };

    if (completed.length > 0) {
      for (const k of PILLARS) {
        pillarAvgs[k] =
          completed.reduce(
            (a, s) => a + (s.scorecard?.pillars[k].score ?? 0),
            0
          ) / completed.length;
      }
    }

    const weakestPillar =
      completed.length > 0
        ? [...PILLARS].sort((a, b) => pillarAvgs[a] - pillarAvgs[b])[0]
        : null;

    const uniquePrompts = new Set(completed.map((s) => s.promptId)).size;

    return {
      completed,
      last7DaysCompleted,
      avgOverall,
      pillarAvgs,
      weakestPillar,
      uniquePrompts,
      northStarHit: last7DaysCompleted >= 2,
    };
  }, [sessions]);

  async function handleDelete(id: string) {
    deleteLocalSession(id);
    setSessions((prev) => prev.filter((s) => s.id !== id));
    await fetch(`/api/sessions/${id}`, { method: "DELETE" }).catch(() => {});
  }

  return (
    <div className="min-h-screen ns-app-canvas">
      <div className="pt-1">
        <SiteNavbar activePath="/dashboard" />
      </div>

      <main className="mx-auto max-w-[1200px] px-4 pb-24 pt-10 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="ns-eyebrow">
              <BarChart3 className="h-3.5 w-3.5" />
              Candidate Progress &amp; North Star KPI
            </span>
            <h1 className="mt-4 text-[34px] font-bold tracking-[-0.03em] text-slate-900 sm:text-[42px]">
              Your Scorecards &amp; Practice History
            </h1>
          </div>

          <Link
            href="/practice"
            className="ns-btn-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" />
            New mock interview
          </Link>
        </div>

        {/* KPI Cards */}
        <section className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="ns-pastel-card rounded-[26px] p-6">
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-800">
              North Star • 7d Streak
            </p>
            <p className="mt-2 flex items-center gap-2 text-[32px] font-extrabold text-slate-900">
              {stats.last7DaysCompleted}
              <span className="text-sm font-semibold text-slate-600">/ 2 target</span>
            </p>
            <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-indigo-800">
              <Flame className="h-3.5 w-3.5" />
              {stats.northStarHit
                ? "Multi-session goal hit this week"
                : "Complete 2+ mocks in 7 days"}
            </p>
          </div>

          <div className="ns-white-card rounded-[26px] p-6">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Avg Bar Score
            </p>
            <p className="mt-2 text-[32px] font-extrabold text-slate-900">
              {stats.completed.length > 0 ? stats.avgOverall.toFixed(1) : "—"}
              <span className="text-base font-semibold text-slate-400"> / 5</span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Across {stats.completed.length} graded session{stats.completed.length === 1 ? "" : "s"}
            </p>
          </div>

          <div className="ns-white-card rounded-[26px] p-6">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Prompt Coverage
            </p>
            <p className="mt-2 text-[32px] font-extrabold text-slate-900">
              {stats.uniquePrompts}
              <span className="text-base font-semibold text-slate-400">
                {" "}
                / {totalPrompts}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-500">Unique cases practiced</p>
          </div>

          <div className="ns-white-card rounded-[26px] p-6">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Weakest Pillar Focus
            </p>
            <p className="mt-2 text-[17px] font-bold leading-snug text-slate-900">
              {stats.weakestPillar
                ? PILLAR_LABELS[stats.weakestPillar]
                : "Run 1st mock to unlock"}
            </p>
            <p className="mt-1 text-xs text-indigo-600 font-semibold">
              {stats.weakestPillar
                ? `${stats.pillarAvgs[stats.weakestPillar].toFixed(1)} avg • Drill recommended`
                : "Calibrated after completion"}
            </p>
          </div>
        </section>

        {/* Pillar Averages Breakdown */}
        {stats.completed.length > 0 && (
          <section className="ns-white-card mt-7 rounded-[28px] p-6 sm:p-7">
            <h2 className="text-lg font-bold text-slate-900">
              4-Pillar Average Performance
            </h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {PILLARS.map((k) => {
                const val = stats.pillarAvgs[k];
                const pct = Math.max(6, (val / 5) * 100);
                return (
                  <div key={k} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-700">{PILLAR_LABELS[k]}</span>
                      <span className="text-slate-900">{val.toFixed(1)} / 5.0</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-sky-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Session List */}
        <section className="mt-8">
          <h2 className="text-lg font-bold text-slate-900">Recent Sessions</h2>

          {!hydrated ? (
            <div className="ns-white-card mt-4 rounded-3xl p-8 text-center text-sm text-slate-500">
              Loading sessions...
            </div>
          ) : sessions.length === 0 ? (
            <div className="ns-white-card mt-4 rounded-[28px] p-12 text-center">
              <p className="text-lg font-bold text-slate-900">
                No mock interviews yet
              </p>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                Complete your first Product Sense, hidden-clue RCA, Metrics, or AI Strategy session to track your calibrated 4-pillar hiring trajectory.
              </p>
              <Link
                href="/practice"
                className="ns-btn-primary mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
              >
                Pick your first prompt
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {sessions.map((s) => (
                <div
                  key={s.id}
                  className="ns-white-card flex flex-col justify-between gap-4 rounded-[24px] p-5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                        {TRACK_META[s.track].shortLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                        {s.status === "completed" ? (
                          <>
                            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                            Graded
                          </>
                        ) : (
                          <>
                            <Clock className="h-3 w-3 text-amber-600" />
                            In progress • Stage {s.currentStage + 1}/5
                          </>
                        )}
                      </span>
                      <span className="text-xs text-slate-400">
                        {formatRelativeDate(s.updatedAt)}
                      </span>
                    </div>

                    <h3 className="mt-2 truncate text-[16px] font-bold text-slate-900">
                      {s.promptTitle}
                    </h3>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    {s.scorecard && (
                      <div className="text-right">
                        <p className="text-xl font-extrabold text-slate-900">
                          {s.scorecard.overallScore.toFixed(1)}
                        </p>
                        <p className="text-[10.5px] font-semibold text-indigo-700">
                          {s.scorecard.verdict}
                        </p>
                      </div>
                    )}

                    <Link
                      href={
                        s.status === "completed"
                          ? `/scorecard/${s.id}`
                          : `/interview/${s.id}`
                      }
                      className="ns-btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                    >
                      {s.status === "completed" ? "View scorecard" : "Resume"}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleDelete(s.id)}
                      aria-label={`Delete session ${s.promptTitle}`}
                      className="rounded-full p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
