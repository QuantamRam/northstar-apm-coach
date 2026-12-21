"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowUp,
  Loader2,
  Mic,
  MicOff,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { cn, countWords } from "@/lib/utils";
import type { InterviewStageIndex } from "@/lib/types";

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: { transcript: string };
    };
  };
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function VoiceComposer({
  stageIndex,
  disabled,
  sending,
  onSend,
  onRecordingChange,
}: {
  stageIndex: InterviewStageIndex;
  disabled: boolean;
  sending: boolean;
  onSend: (text: string, mode: "text" | "voice") => Promise<void>;
  onRecordingChange?: (recording: boolean) => void;
}) {
  const [text, setText] = useState("");
  const [interimText, setInterimText] = useState("");
  const [usedVoice, setUsedVoice] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [levels, setLevels] = useState<number[]>(Array(18).fill(0.18));

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const recordingRef = useRef(false);

  const words = countWords(text);
  const isShortForSolution = stageIndex >= 1 && words > 0 && words < 15;
  const isRambling = words > 220;

  useEffect(() => {
    onRecordingChange?.(recording);
  }, [recording, onRecordingChange]);

  useEffect(() => {
    return () => {
      stopAllAudio();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function stopAllAudio() {
    recordingRef.current = false;
    setRecording(false);
    setInterimText("");

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    recognitionRef.current = null;

    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
    } catch {
      // ignore
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }

    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }

    setLevels(Array(18).fill(0.18));
  }

  async function startVoice() {
    setVoiceError(null);
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!SpeechRec && !navigator.mediaDevices?.getUserMedia) {
      setVoiceError(
        "Voice input isn't supported in this browser. Type your answer cleanly below."
      );
      return;
    }

    recordingRef.current = true;
    setRecording(true);
    setUsedVoice(true);

    // 1. Live microphone waveform analyser (+ optional MediaRecorder for Whisper)
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;

        const AudioContextCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (AudioContextCtor) {
          const ctx = new AudioContextCtor();
          audioCtxRef.current = ctx;
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          const source = ctx.createMediaStreamSource(stream);
          source.connect(analyser);
          const data = new Uint8Array(analyser.frequencyBinCount);

          const tick = () => {
            if (!recordingRef.current) return;
            analyser.getByteFrequencyData(data);
            const next = Array.from({ length: 18 }, (_, i) => {
              const raw = data[i % data.length] ?? 0;
              return Math.max(0.16, Math.min(1, raw / 185));
            });
            setLevels(next);
            rafRef.current = requestAnimationFrame(tick);
          };
          tick();
        }

        // Record audio chunk optionally for Whisper if server has OPENAI_API_KEY
        if (typeof MediaRecorder !== "undefined" && !SpeechRec) {
          audioChunksRef.current = [];
          const rec = new MediaRecorder(stream);
          rec.ondataavailable = (ev) => {
            if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
          };
          rec.onstop = async () => {
            if (audioChunksRef.current.length === 0) return;
            const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
            setTranscribing(true);
            try {
              const fd = new FormData();
              fd.append("audio", blob, "turn.webm");
              const res = await fetch("/api/transcribe", { method: "POST", body: fd });
              const d = (await res.json()) as { text?: string; configured?: boolean };
              if (d.text) {
                setText((prev) => `${prev}${prev ? " " : ""}${d.text}`.trim());
              } else if (d.configured === false) {
                setVoiceError(
                  "Use Chrome/Edge for live Web Speech API, or add OPENAI_API_KEY in .env.local for Whisper."
                );
              }
            } catch {
              setVoiceError("Audio upload failed. Please edit or type below.");
            } finally {
              setTranscribing(false);
            }
          };
          rec.start();
          mediaRecorderRef.current = rec;
        }
      }
    } catch {
      setVoiceError(
        "Microphone permission blocked. Allow mic access or continue typing below."
      );
      stopAllAudio();
      return;
    }

    // 2. Real-time browser Web Speech API transcription
    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = "en-US";

        rec.onresult = (event) => {
          let finalChunk = "";
          let interimChunk = "";
          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            const phrase = event.results[i][0]?.transcript ?? "";
            if (event.results[i].isFinal) {
              finalChunk += `${phrase} `;
            } else {
              interimChunk += phrase;
            }
          }
          if (finalChunk.trim()) {
            setText((prev) => `${prev}${prev ? " " : ""}${finalChunk.trim()}`);
          }
          setInterimText(interimChunk.trim());
        };

        rec.onerror = (ev) => {
          if (ev.error === "not-allowed") {
            setVoiceError("Microphone access denied. Check browser mic permissions.");
            stopAllAudio();
          }
        };

        rec.onend = () => {
          if (recordingRef.current) {
            try {
              rec.start();
            } catch {
              // ignore restart race
            }
          }
        };

        rec.start();
        recognitionRef.current = rec;
      } catch {
        // MediaRecorder / waveform still handles gracefully
      }
    }
  }

  function toggleVoice() {
    if (recording) {
      stopAllAudio();
    } else {
      startVoice();
    }
  }

  async function handleSubmit() {
    const trimmed = text.trim();
    if (!trimmed || disabled || sending) return;
    if (recording) stopAllAudio();
    const mode: "text" | "voice" = usedVoice ? "voice" : "text";
    setText("");
    setInterimText("");
    setUsedVoice(false);
    await onSend(trimmed, mode);
  }

  return (
    <div className="ns-white-card rounded-[26px] p-4 sm:p-5">
      {/* Live waveform bar while recording */}
      {recording && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-[#eef2ff] via-[#f5f3ff] to-[#e0f2fe] px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="ns-pulse-dot h-2.5 w-2.5 rounded-full bg-rose-500" />
            <span className="text-xs font-bold text-indigo-900">
              Listening live — edit transcript below before sending
            </span>
          </div>

          <div
            className="flex h-7 items-center gap-[3px]"
            aria-label="Live audio waveform"
          >
            {levels.map((lvl, i) => (
              <span
                key={i}
                className="w-[3px] rounded-full bg-gradient-to-t from-indigo-600 to-sky-400 transition-all duration-75"
                style={{ height: `${Math.round(lvl * 26)}px` }}
              />
            ))}
          </div>
        </div>
      )}

      {transcribing && (
        <div className="mb-3 flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-medium text-sky-800">
          <UploadCloud className="h-4 w-4 animate-pulse" />
          Transcribing audio with Whisper...
        </div>
      )}

      {voiceError && (
        <div className="mb-3 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-800">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          {voiceError}
        </div>
      )}

      {/* Quick text-edit textarea */}
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            handleSubmit();
          }
        }}
        rows={3}
        disabled={disabled || sending}
        placeholder={
          stageIndex === 0
            ? "Ask clarifying questions about constraints, goals, platform, or data integrity... (Ctrl+Enter to send)"
            : "Speak or type a concise, structured response (target 40–150 words)... (Ctrl+Enter to send)"
        }
        className="w-full resize-none rounded-2xl border border-slate-200/80 bg-slate-50/60 px-4 py-3 text-[14px] leading-relaxed text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-400 focus:bg-white disabled:opacity-60"
      />

      {interimText && (
        <p className="mt-1.5 px-1 text-xs italic text-indigo-600">
          Hearing: “{interimText}”
        </p>
      )}

      {/* Footer toolbar */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold",
              isRambling
                ? "bg-amber-100 text-amber-800"
                : isShortForSolution
                ? "bg-rose-50 text-rose-700"
                : "bg-slate-100 text-slate-600"
            )}
          >
            {words} words
            {isRambling
              ? " • Tighten up (>220w)"
              : isShortForSolution
              ? " • Aim ≥15w"
              : ""}
          </span>

          {usedVoice && (
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700">
              <Sparkles className="h-3 w-3" />
              Voice draft (editable)
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={disabled || sending}
            onClick={toggleVoice}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50",
              recording
                ? "border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100"
                : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
            )}
          >
            {recording ? (
              <>
                <MicOff className="h-3.5 w-3.5" />
                Stop mic
              </>
            ) : (
              <>
                <Mic className="h-3.5 w-3.5" />
                Speak answer
              </>
            )}
          </button>

          <button
            type="button"
            disabled={disabled || sending || !text.trim()}
            onClick={handleSubmit}
            className="ns-btn-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold cursor-pointer disabled:cursor-not-allowed disabled:opacity-45"
          >
            {sending ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Probing...
              </>
            ) : (
              <>
                Send turn
                <ArrowUp className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
