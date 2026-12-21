import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export function formatTimer(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function scoreToBand(
  score: number
): "Strong Hire" | "Hire" | "Leaning No Hire" | "No Hire" {
  if (score >= 4.2) return "Strong Hire";
  if (score >= 3.4) return "Hire";
  if (score >= 2.5) return "Leaning No Hire";
  return "No Hire";
}

export function roundHalf(val: number): number {
  return Math.round(Math.min(5, Math.max(1, val)) * 2) / 2;
}

export function roundTenth(val: number): number {
  return Math.round(Math.min(5, Math.max(1, val)) * 10) / 10;
}

export function generateId(prefix = "id"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 10)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 12)}`;
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function clampWordsWithQuestion(
  raw: string,
  fallbackQuestion: string,
  maxWords = 58
): string {
  let cleaned = raw.replace(/\s+/g, " ").trim();
  if (!cleaned) return fallbackQuestion;

  // Keep max 3 crisp sentences
  const sentences = cleaned.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [cleaned];
  if (sentences.length > 3) {
    cleaned = sentences.slice(0, 3).join(" ").trim();
  }

  let words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length > maxWords) {
    const qMark = cleaned.lastIndexOf("?");
    if (qMark !== -1) {
      const sentenceParts = cleaned.match(/[^.!?]+[.!?]+/g) ?? [];
      const lastQ = [...sentenceParts].reverse().find((s) => s.includes("?"));
      if (lastQ) {
        const lastQWords = lastQ.trim().split(/\s+/).length;
        if (lastQWords <= maxWords - 6) {
          const prefixBudget = maxWords - lastQWords;
          const rest = words.slice(0, prefixBudget).join(" ").replace(/[,;:\s]+$/, "");
          cleaned = `${rest}. ${lastQ.trim()}`;
          words = cleaned.split(/\s+/).filter(Boolean);
        }
      }
    }
    if (words.length > maxWords) {
      const qShort = fallbackQuestion.trim();
      const qLen = qShort.split(/\s+/).length;
      const keep = Math.max(8, maxWords - qLen);
      const trimmed = words.slice(0, keep).join(" ").replace(/[.,;:\s]+$/, "");
      cleaned = `${trimmed}. ${qShort}`;
    }
  }

  if (!cleaned.endsWith("?")) {
    const candidate = `${cleaned.replace(/[.!]+$/, "")}. ${fallbackQuestion}`;
    if (candidate.split(/\s+/).length <= 59) {
      cleaned = candidate;
    } else {
      const keep = Math.max(6, 58 - fallbackQuestion.split(/\s+/).length);
      cleaned = `${cleaned.split(/\s+/).slice(0, keep).join(" ").replace(/[.,;:\s]+$/, "")}. ${fallbackQuestion}`;
    }
  }

  return cleaned;
}

export function isGibberishOrOffTopic(text: string): boolean {
  const cleaned = text.trim().toLowerCase();
  if (!cleaned) return true;
  const words = cleaned.split(/\s+/).filter(Boolean);
  // Keyboard smash / repeated single chars
  if (/^(asdf|qwer|zxcv|test|hello|hi|idk|nah|ok|okay|yes|no|whatever|lorem|foo|bar|\W+)+$/.test(cleaned)) {
    return true;
  }
  const lettersOnly = cleaned.replace(/[^a-z]/g, "");
  if (lettersOnly.length < 4) return true;
  // Vowel ratio heuristic for gibberish strings
  const vowels = (lettersOnly.match(/[aeiou]/g) ?? []).length;
  if (lettersOnly.length >= 12 && vowels / lettersOnly.length < 0.14) {
    return true;
  }
  // Very repetitive single word
  if (words.length >= 4) {
    const unique = new Set(words);
    if (unique.size === 1) return true;
  }
  return false;
}
