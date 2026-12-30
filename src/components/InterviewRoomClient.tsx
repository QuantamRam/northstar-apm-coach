"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  CheckCircle2,
  Clock,
  Flag,
  KeyRound,
  Loader2,
  Pause,
  Play,
  ShieldCheck,
  UserRound,
  Zap,
} from "lucide-react";
import { NorthstarLogo } from "./NorthstarLogo";
import { VoiceComposer } from "./VoiceComposer";
import {
  INTERVIEW_STAGES,
  TRACK_META,
  type InterviewSession,
  type PublicPrompt,
} from "@/lib/types";
import { getLocalSession, saveLocalSession } from "@/lib/client-storage";
import { cn, formatTimer } from "@/lib/utils";

export function InterviewRoomClient({
  sessionId,
  initialSession,
  prompt,
}: {
  sessionId: string;
  initialSession: InterviewSession | null;
  prompt: PublicPrompt | null;
}) {
  const router = useRouter();
  const [resolvedId, setResolvedId] = useState<string>(sessionId);
  const [hydrating, setHydrating] = useState<boolean>(!initialSession);
  const [session, setSession] = useState<InterviewSession | null>(initialSession);
  const [promptData, setPromptData] = useState<PublicPrompt | null>(prompt);
  const [remaining, setRemaining] = useState<number>(
    initialSession?.remainingSeconds ?? 25 * 60
  );
  const [timerPaused, setTimerPaused] = useState(false);
  const [sending, setSending] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [bannerMsg, setBannerMsg] = useState<{
    tone: "clue" | "warn" | "error";
    text: string;
  } | null>(null);

  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const parts = window.location.pathname.split("/").filter(Boolean);
    const tail = parts[parts.length - 1];
    if (tail && tail !== "room" && tail !== sessionId) {
      setResolvedId(tail);
    }
  }, [sessionId]);

  // Hydrate from localStorage or server API (supports Netlify static export + warm functions)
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
        setRemaining(local.remainingSeconds);
        setHydrating(false);
        if (!promptData) {
          fetch("/api/prompts")
            .then((r) => r.json())
            .then((d: { prompts: PublicPrompt[] }) => {
              const match = d.prompts?.find((p) => p.id === local.promptId);
              if (match && !cancelled) setPromptData(match);
            })
            .catch(() => {});
        }
        return;
      }

      if (resolvedId && resolvedId !== "room") {
        try {
          const res = await fetch(`/api/sessions/${encodeURIComponent(resolvedId)}`);
          if (res.ok) {
            const d = (await res.json()) as {
              session?: InterviewSession;
              prompt?: PublicPrompt | null;
            };
            if (d.session && !cancelled) {
              setSession(d.session);
              setRemaining(d.session.remainingSeconds);
              saveLocalSession(d.session);
              if (d.prompt) setPromptData(d.prompt);
            }
          }
        } catch {
          // ignore cleanly
        }
      }
      if (!cancelled) setHydrating(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [session, resolvedId, promptData]);

  // Auto-scroll transcript on new turn
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [session?.turns.length]);

  // 25-minute countdown timer
  useEffect(() => {
    if (!session || session.status === "completed" || timerPaused || evaluating) return;
    const interval = window.setInterval(() => {
      setRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [session, timerPaused, evaluating]);

  // Keep local snapshot synced with timer ticks every 10s
  useEffect(() => {
    if (!session || remaining % 10 !== 0) return;
    const next = { ...session, remainingSeconds: remaining };
    saveLocalSession(next);
  }, [remaining, session]);

  async function handleSendTurn(text: string, inputMode: "text" | "voice") {
    if (!session) return;
    setSending(true);
    setBannerMsg(null);
    try {
      const res = await fetch("/api/interview/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: session.id,
          message: text,
          inputMode,
          remainingSeconds: remaining,
          sessionSnapshot: session,
        }),
      });
      if (!res.ok) throw new Error("Failed turn request");
      const data = await res.json();
      setSession(data.session);
      saveLocalSession(data.session);

      if (data.clueUnlocked) {
        setBannerMsg({
          tone: "clue",
          text: `Clue unlocked: ${data.clueUnlocked.topic}`,
        });
      } else if (data.interviewerTurn?.metadata?.guardrailTriggered === "too-short") {
        setBannerMsg({
          tone: "warn",
          text: "Guardrail active: answer was under 15 words. Expand with structure to advance.",
        });
      } else if (data.interviewerTurn?.metadata?.guardrailTriggered === "off-topic") {
        setBannerMsg({
          tone: "warn",
          text: "Guardrail active: paused on off-topic/incomplete input instead of advancing.",
        });
      } else if (data.interviewerTurn?.metadata?.guardrailTriggered === "anti-ramble") {
        setBannerMsg({
          tone: "warn",
          text: "Anti-ramble nudge: answer exceeded 220 words. Keep next turn crisp.",
        });
      }
    } catch {
      setBannerMsg({
        tone: "error",
        text: "Could not send turn. Check connection and try again.",
      });
    } finally {
      setSending(false);
    }
  }

  async function handleEndAndGrade() {
    if (!session || evaluating) return;
    setEvaluating(true);
    setBannerMsg(null);
    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: session.id,
          remainingSeconds: remaining,
          sessionSnapshot: session,
        }),
      });
      if (!res.ok) throw new Error("Evaluation failed");
      const data = await res.json();
      saveLocalSession(data.session);
      router.push(`/scorecard/${data.session.id}`);
    } catch {
      setBannerMsg({
        tone: "error",
        text: "Scorecard generation failed. Please try again.",
      });
      setEvaluating(false);
    }
  }

  if (hydrating) {
    return (
      <div className="min-h-screen ns-app-canvas px-4 py-24 text-center">
        <div className="ns-white-card mx-auto max-w-md rounded-3xl p-8">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-600" />
          <p className="mt-3 text-sm font-medium text-slate-600">
            Loading your mock interview room...
          </p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen ns-app-canvas px-4 py-24 text-center">
        <div className="ns-white-card mx-auto max-w-md rounded-3xl p-8">
          <h1 className="text-xl font-bold text-slate-900">Session not found</h1>
          <p className="mt-2 text-sm text-slate-600">
            This session may have expired or been cleared from browser storage.
          </p>
          <Link
            href="/practice"
            className="ns-btn-primary mt-6 inline-block rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            Back to prompt bank
          </Link>
        </div>
      </div>
    );
  }

  const candidateTurnCount = session.turns.filter((t) => t.role === "candidate").length;
  const stageDef = INTERVIEW_STAGES[session.currentStage];
  const lastAgentTurn = [...session.turns].reverse().find((t) => t.role === "interviewer");
  const isLowTime = remaining <= 300;
  const isCriticalTime = remaining <= 120;

  return (
    <div className="min-h-screen ns-app-canvas flex flex-col">
      {/* Compact Room Header */}
      <header className="sticky top-0 z-30 border-b border-indigo-100/80 bg-white/85 px-4 py-3 backdrop-blur-xl sm:px-6">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/practice"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
              aria-label="Back to tracks"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <NorthstarLogo compact href="/" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate max-w-[260px] sm:max-w-[380px] text-sm font-bold text-slate-900">
                  {session.promptTitle}
                </span>
                <span className="hidden rounded-full border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-[10.5px] font-bold text-indigo-700 sm:inline-block">
                  {TRACK_META[session.track].shortLabel}
                </span>
              </div>
              <p className="text-[11.5px] text-slate-500">
                {session.mode === "drill"
                  ? `Focused Drill • ${stageDef.label}`
                  : `Stage ${session.currentStage + 1} of 5 • ${stageDef.label}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Timer Pill */}
            <div
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold tabular-nums",
                isCriticalTime
                  ? "border-rose-300 bg-rose-50 text-rose-700"
                  : isLowTime
                  ? "border-amber-300 bg-amber-50 text-amber-800"
                  : "border-slate-200 bg-white text-slate-800"
              )}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>{formatTimer(remaining)}</span>
              <button
                type="button"
                aria-label={timerPaused ? "Resume timer" : "Pause timer"}
                onClick={() => setTimerPaused((p) => !p)}
                className="rounded-full p-0.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                {timerPaused ? (
                  <Play className="h-3 w-3" />
                ) : (
                  <Pause className="h-3 w-3" />
                )}
              </button>
            </div>

            <button
              type="button"
              disabled={evaluating || candidateTurnCount === 0}
              onClick={handleEndAndGrade}
              className="ns-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-45"
            >
              {evaluating ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Grading...
                </>
              ) : (
                <>
                  <Flag className="h-3.5 w-3.5" />
                  End &amp; Grade
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Interview Studio */}
      <main className="mx-auto grid w-full max-w-[1280px] flex-1 gap-5 px-4 py-5 lg:grid-cols-[340px_1fr] sm:px-6">
        {/* LEFT SIDEBAR — Stage tracker, dual participant card matching Figma Hero, clues */}
        <aside className="flex flex-col gap-4">
          {/* Dual Participant Live Card matching Figma Screenshot 1 */}
          <div className="ns-white-card rounded-[26px] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">Live Session Room</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-0.5 text-[10.5px] font-semibold text-indigo-700">
                <span className="ns-pulse-dot h-1.5 w-1.5 rounded-full bg-indigo-600" />
                {isRecording ? "Recording mic" : sending ? "Thinking" : "Live"}
              </span>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-slate-100 bg-[#f0f4fd] p-3 text-center">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    {session.candidateName || "You"}
                  </span>
                  <span className="text-slate-400">
                    {isRecording ? "Speaking" : "Ready"}
                  </span>
                </div>
                <div className="flex h-16 items-center justify-center">
                  <div
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all",
                      isRecording
                        ? "border-indigo-500 bg-indigo-50 text-indigo-700 scale-105"
                        : "border-slate-500/70 text-slate-600"
                    )}
                  >
                    <UserRound className="h-5 w-5" />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-indigo-100/70 bg-[#f2efff] p-3 text-center">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="inline-flex items-center gap-1 font-semibold text-indigo-900">
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                    Group PM
                  </span>
                  <span className="text-indigo-500">
                    {sending ? "Probing" : "Listening"}
                  </span>
                </div>
                <div className="flex h-16 items-center justify-center">
                  <div
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 transition-all",
                      sending && "animate-pulse scale-105"
                    )}
                  >
                    <Bot className="h-5.5 w-5.5" />
                  </div>
                </div>
              </div>
            </div>

            {/* Live AI persona metrics */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1 font-medium">
                <Zap className="h-3 w-3 text-indigo-500" />
                {lastAgentTurn?.latencyMs ? `${lastAgentTurn.latencyMs}ms` : "<1.5s budget"}
              </span>
              <span className="inline-flex items-center gap-1 font-medium">
                <ShieldCheck className="h-3 w-3 text-emerald-500" />
                {lastAgentTurn?.wordCount ?? 0}/60 words cap
              </span>
            </div>
          </div>

          {/* 5-Stage Progress Indicator */}
          <div className="ns-white-card rounded-[26px] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Stage Progress
              </span>
              <span className="text-xs font-bold text-indigo-700">
                {session.currentStage + 1} / 5
              </span>
            </div>
            <div className="mt-3 space-y-2">
              {INTERVIEW_STAGES.map((st) => {
                const isDone = st.index < session.currentStage;
                const isActive = st.index === session.currentStage;
                return (
                  <div
                    key={st.index}
                    className={cn(
                      "flex items-start gap-2.5 rounded-2xl border px-3 py-2 text-xs transition-colors",
                      isActive
                        ? "border-indigo-200 bg-indigo-50/80 text-indigo-950"
                        : isDone
                        ? "border-emerald-100 bg-emerald-50/50 text-emerald-900"
                        : "border-transparent bg-slate-50/60 text-slate-500"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                        isActive
                          ? "bg-indigo-600 text-white"
                          : isDone
                          ? "bg-emerald-500 text-white"
                          : "bg-slate-200 text-slate-600"
                      )}
                    >
                      {isDone ? <CheckCircle2 className="h-3 w-3" /> : st.index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold leading-tight">{st.label}</p>
                      {isActive && (
                        <p className="mt-0.5 text-[11px] leading-snug text-indigo-800/80">
                          {st.objective}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Hidden Clue Counter (Never reveals unfound clues!) */}
          {promptData && promptData.clueCount > 0 && (
            <div className="ns-pastel-card rounded-[24px] p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <KeyRound className="h-3.5 w-3.5 text-indigo-700" />
                  Hidden Context Clues
                </span>
                <span className="rounded-full bg-white/85 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                  {session.unlockedClueIds.length} / {promptData.clueCount}
                </span>
              </div>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-700">
                Ask targeted diagnostic questions (platform, deploys, funnel steps, latency, or monetization) to unlock hidden facts.
              </p>
            </div>
          )}
        </aside>

        {/* RIGHT MAIN TRANSCRIPT + DUAL-MODE COMPOSER */}
        <section className="flex min-h-[600px] flex-col gap-4">
          {/* Prompt Brief Pill */}
          {promptData && (
            <div className="ns-white-card rounded-2xl px-5 py-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                Prompt Brief
              </p>
              <p className="mt-1 text-[13.5px] leading-relaxed text-slate-700">
                {promptData.promptStatement}
              </p>
            </div>
          )}

          {/* Feedback banner (clue unlocked / guardrail triggered) */}
          {bannerMsg && (
            <div
              className={cn(
                "flex items-center gap-2.5 rounded-2xl border px-4 py-2.5 text-xs font-semibold",
                bannerMsg.tone === "clue"
                  ? "border-indigo-200 bg-indigo-50 text-indigo-900"
                  : bannerMsg.tone === "warn"
                  ? "border-amber-200 bg-amber-50 text-amber-900"
                  : "border-rose-200 bg-rose-50 text-rose-800"
              )}
            >
              {bannerMsg.tone === "clue" ? (
                <KeyRound className="h-4 w-4 text-indigo-600" />
              ) : (
                <AlertTriangle className="h-4 w-4" />
              )}
              <span>{bannerMsg.text}</span>
            </div>
          )}

          {/* Transcript stream */}
          <div className="ns-white-card flex-1 space-y-3.5 overflow-y-auto rounded-[28px] p-4 sm:p-6 max-h-[58vh]">
            {session.turns.map((turn) => {
              const isAgent = turn.role === "interviewer";
              return (
                <div
                  key={turn.id}
                  className={cn(
                    "flex flex-col gap-1",
                    isAgent ? "items-start" : "items-end"
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[92%] sm:max-w-[82%] rounded-3xl px-4.5 py-3.5 border",
                      isAgent
                        ? "rounded-tl-lg border-indigo-100 bg-[#f4f2ff] text-slate-900"
                        : "rounded-tr-lg border-slate-200 bg-white text-slate-900 shadow-sm"
                    )}
                  >
                    <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="inline-flex items-center gap-1 font-bold">
                        {isAgent ? (
                          <Bot className="h-3.5 w-3.5 text-indigo-600" />
                        ) : (
                          <UserRound className="h-3.5 w-3.5 text-emerald-600" />
                        )}
                        {isAgent
                          ? "Northstar Agent"
                          : session.candidateName || "You"}
                      </span>
                      <span className="text-slate-400">
                        Stage {turn.stage + 1}:{" "}
                        {INTERVIEW_STAGES[turn.stage].shortLabel}
                      </span>
                      {turn.inputMode === "voice" && (
                        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                          Voice
                        </span>
                      )}
                      {turn.metadata?.probeType && (
                        <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-indigo-700 border border-indigo-100">
                          {turn.metadata.probeType}
                        </span>
                      )}
                    </div>

                    <p className="text-[14px] leading-relaxed whitespace-pre-wrap">
                      {turn.content}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-[10.5px] text-slate-400">
                      <span>{turn.wordCount} words</span>
                      {isAgent && typeof turn.latencyMs === "number" && (
                        <span>{turn.latencyMs}ms</span>
                      )}
                      {isAgent && turn.engine && (
                        <span className="capitalize">
                          {turn.engine.replace("-", " ")}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-2 rounded-3xl rounded-tl-lg border border-indigo-100 bg-[#f4f2ff] px-4 py-3 text-xs font-medium text-indigo-700">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Evaluating your turn &amp; preparing follow-up...
                </div>
              </div>
            )}
            <div ref={transcriptEndRef} />
          </div>

          {/* Voice + Text Composer */}
          <VoiceComposer
            stageIndex={session.currentStage}
            disabled={session.status === "completed" || evaluating}
            sending={sending}
            onSend={handleSendTurn}
            onRecordingChange={setIsRecording}
          />
        </section>
      </main>
    </div>
  );
}
