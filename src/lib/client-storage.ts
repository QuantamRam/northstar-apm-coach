"use client";

import type { CandidateProfile, InterviewSession } from "@/lib/types";

const SESSIONS_KEY = "northstar_sessions_v1";
const PROFILE_KEY = "northstar_profile_v1";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadLocalSessions(): InterviewSession[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as InterviewSession[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalSession(session: InterviewSession): void {
  if (!isBrowser()) return;
  try {
    const existing = loadLocalSessions().filter((s) => s.id !== session.id);
    const next = [session, ...existing].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(next.slice(0, 50)));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function getLocalSession(id: string): InterviewSession | undefined {
  return loadLocalSessions().find((s) => s.id === id);
}

export function deleteLocalSession(id: string): void {
  if (!isBrowser()) return;
  try {
    const next = loadLocalSessions().filter((s) => s.id !== id);
    window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
}

export function loadProfile(): CandidateProfile | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CandidateProfile;
  } catch {
    return null;
  }
}

export function saveProfile(profile: CandidateProfile): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore
  }
}

export function clearProfile(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(PROFILE_KEY);
  } catch {
    // Ignore
  }
}
