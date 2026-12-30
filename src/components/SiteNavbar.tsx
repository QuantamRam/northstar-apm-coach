"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X, CheckCircle2, User } from "lucide-react";
import { NorthstarLogo } from "./NorthstarLogo";
import { SampleDemoModal } from "./SampleDemoModal";
import { clearProfile, loadProfile, saveProfile } from "@/lib/client-storage";
import type { CandidateProfile } from "@/lib/types";
import { cn } from "@/lib/utils";

export function SiteNavbar({ activePath = "/" }: { activePath?: string }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [nameInput, setNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [personaInput, setPersonaInput] =
    useState<CandidateProfile["persona"]>("apm-applicant");

  useEffect(() => {
    const saved = loadProfile();
    if (saved) {
      setProfile(saved);
      setNameInput(saved.name);
      setEmailInput(saved.email);
      setPersonaInput(saved.persona);
    }
  }, []);

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const cleanName = nameInput.trim() || "Candidate";
    const next: CandidateProfile = {
      name: cleanName,
      email: emailInput.trim() || "candidate@local.workspace",
      persona: personaInput,
    };
    saveProfile(next);
    setProfile(next);
    setProfileOpen(false);
  }

  function handleSignOut() {
    clearProfile();
    setProfile(null);
    setNameInput("");
    setEmailInput("");
    setProfileOpen(false);
  }

  const navLinks = [
    { href: "/#how-it-works", label: "How it works" },
    { href: "/practice", label: "Tracks" },
    { href: "/rubric", label: "Rubric" },
    { href: "/dashboard", label: "Scorecards" },
    { href: "/case-study", label: "Case Study & PRD" },
  ];

  return (
    <>
      <header className="sticky top-4 z-40 px-4 sm:px-6 no-print">
        <div className="ns-floating-nav mx-auto flex max-w-[1200px] items-center justify-between gap-4 rounded-full px-4 py-2 sm:px-5">
          <NorthstarLogo href="/" />

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 lg:flex"
          >
            {navLinks.map((link) => {
              const isActive =
                link.href !== "/#how-it-works" &&
                link.href !== "/#playbooks" &&
                activePath.startsWith(link.href);
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={cn(
                    "text-[13.5px] font-medium transition-colors whitespace-nowrap",
                    isActive
                      ? "text-indigo-600 font-semibold"
                      : "text-slate-600 hover:text-slate-900"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13.5px] font-medium text-slate-700 hover:text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
            >
              {profile ? (
                <>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-bold text-indigo-700">
                    {profile.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="max-w-[90px] truncate">{profile.name}</span>
                </>
              ) : (
                "Sign in"
              )}
            </button>

            <button
              type="button"
              onClick={() => setDemoOpen(true)}
              className="ns-btn-secondary rounded-full px-4 py-2 text-[13px] font-semibold cursor-pointer whitespace-nowrap"
            >
              Watch demo
            </button>

            <Link
              href="/practice"
              className="ns-btn-primary rounded-full px-4.5 py-2 text-[13px] font-semibold whitespace-nowrap"
            >
              Start mock
            </Link>
          </div>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="ns-white-card mx-auto mt-2.5 max-w-[1200px] rounded-3xl p-4 md:hidden">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-indigo-50/70 hover:text-indigo-700"
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setProfileOpen(true);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700"
              >
                <User className="h-4 w-4" />
                {profile ? profile.name : "Sign in / Set persona"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setDemoOpen(true);
                }}
                className="ns-btn-secondary rounded-full px-4 py-2.5 text-sm font-semibold"
              >
                Watch demo
              </button>
              <Link
                href="/practice"
                onClick={() => setMobileOpen(false)}
                className="ns-btn-primary rounded-full px-4 py-2.5 text-center text-sm font-semibold"
              >
                Start mock interview
              </Link>
            </div>
          </div>
        )}
      </header>

      <SampleDemoModal open={demoOpen} onClose={() => setDemoOpen(false)} />

      {profileOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Candidate profile"
        >
          <div className="ns-white-card relative w-full max-w-md rounded-3xl p-6">
            <button
              type="button"
              onClick={() => setProfileOpen(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="ns-eyebrow mb-3">Local Candidate Workspace</span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              {profile ? "Update your prep profile" : "Set up your Northstar profile"}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Saved locally in your browser to personalize interviewer greeting and default track recommendations.
            </p>

            <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Name
                </label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="e.g. Aarav Patel"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Email (optional)
                </label>
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="you@university.edu"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Target Persona
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {[
                    {
                      id: "apm-applicant" as const,
                      title: "APM Applicant",
                      desc: "Q1 campus / off-campus loops",
                    },
                    {
                      id: "ai-pm-builder" as const,
                      title: "AI PM Transition",
                      desc: "Latency, evals & failure modes",
                    },
                  ].map((item) => {
                    const selected = personaInput === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPersonaInput(item.id)}
                        className={cn(
                          "rounded-2xl border p-3 text-left transition-all cursor-pointer",
                          selected
                            ? "border-indigo-500 bg-indigo-50/70 shadow-sm"
                            : "border-slate-200 bg-white hover:border-indigo-200"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-900">
                            {item.title}
                          </span>
                          {selected && (
                            <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">{item.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                {profile ? (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                  >
                    Clear profile
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-400">
                    Connect Supabase in .env for cloud auth
                  </span>
                )}
                <button
                  type="submit"
                  className="ns-btn-primary rounded-full px-5 py-2.5 text-sm font-semibold cursor-pointer"
                >
                  Save profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
