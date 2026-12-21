import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Cpu,
  Hourglass,
  Inbox,
  Layers,
  Mic,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { SiteNavbar } from "@/components/SiteNavbar";
import { HeroLiveCard } from "@/components/HeroLiveCard";
import { SiteFooter } from "@/components/SiteFooter";
import { TRACK_META } from "@/lib/types";
import { ANCHORED_EXAMPLES } from "@/lib/ai/rubric";
import { getPromptCountsByTrack } from "@/data/prompts-server";

export default function HomePage() {
  const counts = getPromptCountsByTrack();
  const totalPrompts = Object.values(counts).reduce((a, b) => a + b, 0);

  const kpiCards = [
    {
      label: "CURATED BANK",
      value: `${totalPrompts} prompts`,
      desc: "Product Sense, hidden-clue RCA, Metrics & AI Strategy tailored to Consumer and B2B SaaS.",
    },
    {
      label: "HIRING RUBRIC",
      value: "4 pillars (1–5)",
      desc: "Every transcript is graded against anchored 2.0 vs. 4.5 examples to eliminate sycophancy.",
    },
    {
      label: "FEEDBACK SPEED",
      value: "< 5 seconds",
      desc: "Quote-level highlights, Strong-Hire rewrites, and a targeted weakest-pillar drill instantly.",
    },
  ];

  const problemCards = [
    {
      icon: Inbox,
      iconBg: "bg-indigo-100/90 text-indigo-700",
      title: "Flattering LLM chats",
      body: "Generic prompts praise 500-word essays without challenging missing segments, vague metrics, or hidden edge cases.",
      quote:
        "“My generic AI chats gave me 4.5/5 every time, then I froze on guardrail metrics in the real panel.”",
      cardClass: "ns-pastel-card",
    },
    {
      icon: Hourglass,
      iconBg: "bg-amber-100/90 text-amber-700",
      title: "Uneven peer mocks",
      body: "Scheduling partner mocks takes days, and feedback swings wildly depending on who happens to interview you.",
      quote:
        "“We spent 40 minutes brainstorming UI buttons with zero scoping discipline or prioritization math.”",
      cardClass: "ns-pastel-card-alt",
    },
    {
      icon: BarChart3,
      iconBg: "bg-sky-100/90 text-sky-700",
      title: "Zero rubric signal",
      body: "Unstructured notes hide which exact stage broke—making it impossible to drill weak competencies deliberately.",
      quote:
        "“I knew my answer sounded rambly, but couldn't see where I lost points across framing vs. tradeoffs.”",
      cardClass: "ns-pastel-card-cool",
    },
  ];

  const stepCards = [
    {
      num: "1",
      title: "Pick track & style",
      body: "Select Product Sense, RCA, Metrics, or AI Strategy in Consumer Growth or B2B SaaS style across 3 difficulty tiers.",
      cardClass: "ns-pastel-card",
    },
    {
      num: "2",
      title: "Scope stage by stage",
      body: "Move through 5 time-boxed stages (Clarify → Users → Pain → Solutions → Metrics) with a live 25-minute countdown.",
      cardClass: "ns-pastel-card-alt",
    },
    {
      num: "3",
      title: "Speak or type cleanly",
      body: "Use browser Speech-to-Text with a live waveform & quick-edit box—or type crisp answers with anti-ramble alerts.",
      cardClass: "ns-pastel-card-cool",
    },
    {
      num: "4",
      title: "Earn calibrated scorecard",
      body: "Get 1–5 pillar scores, verbatim quote highlights, a Strong-Hire rewrite, and a 1-click drill for your lowest pillar.",
      cardClass: "ns-pastel-card-warm",
    },
  ];

  const playbooks = [
    {
      ...TRACK_META["product-sense"],
      count: counts["product-sense"],
      icon: Layers,
      cardClass: "ns-pastel-card",
    },
    {
      ...TRACK_META.rca,
      count: counts.rca,
      icon: Target,
      cardClass: "ns-pastel-card-alt",
    },
    {
      ...TRACK_META["ai-strategy"],
      count: counts["ai-strategy"],
      icon: Cpu,
      cardClass: "ns-pastel-card-cool",
    },
    {
      ...TRACK_META.metrics,
      count: counts.metrics,
      icon: TrendingUp,
      cardClass: "ns-pastel-card-warm",
    },
  ];

  return (
    <div className="min-h-screen ns-app-canvas">
      <div className="ns-hero-mesh pb-20 pt-1">
        <SiteNavbar activePath="/" />

        {/* HERO SECTION — faithfully matched to Screenshot 1 */}
        <section className="mx-auto max-w-[1200px] px-4 pt-12 sm:px-6 lg:pt-16">
          <div className="grid items-center gap-12 lg:grid-cols-[1.18fr_0.92fr] lg:gap-10">
            <div>
              <span className="ns-eyebrow">
                <Sparkles className="h-3.5 w-3.5" />
                24/7 AI Mock Interview Room
              </span>

              <h1 className="mt-6 max-w-[600px] text-[40px] font-bold leading-[1.06] tracking-[-0.035em] text-[#0f172a] sm:text-[50px] lg:text-[56px]">
                Practice real APM interviews without losing the human pushback.
              </h1>

              <p className="mt-5 max-w-[540px] text-[16px] leading-[1.65] text-slate-600 sm:text-[17px]">
                Northstar enforces stage-by-stage scoping, challenges vague metrics like a senior Group PM, and hands you a calibrated 4-pillar hiring scorecard—complete with quote highlights, Strong-Hire rewrites, and targeted drills.
              </p>

              {/* Two white inline mini-feature cards matching Screenshot 1 */}
              <div className="mt-7 grid max-w-[560px] gap-3.5 sm:grid-cols-2">
                <div className="ns-white-card flex items-start gap-3 rounded-2xl px-4 py-3.5">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                    <Mic className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[13.5px] font-bold text-slate-900">
                      Adaptive probing persona
                    </p>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-slate-500">
                      2–3 crisp sentences per turn, under 60 words, pushing back on missing segments or guardrails.
                    </p>
                  </div>
                </div>

                <div className="ns-white-card flex items-start gap-3 rounded-2xl px-4 py-3.5">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-600">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[13.5px] font-bold text-slate-900">
                      Calibrated scorecards
                    </p>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-slate-500">
                      Strict 1.0–5.0 grading with anti-sycophancy caps, quote proof, and Strong-Hire rewrites.
                    </p>
                  </div>
                </div>
              </div>

              {/* Dual CTA pills */}
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/practice"
                  className="ns-btn-primary rounded-full px-6 py-3 text-[14.5px] font-semibold"
                >
                  Start a mock interview
                </Link>
                <Link
                  href="/rubric"
                  className="ns-btn-secondary rounded-full px-6 py-3 text-[14.5px] font-semibold"
                >
                  Inspect 4-pillar rubric
                </Link>
              </div>

              {/* Micro trust caption */}
              <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] tracking-wide">
                <span className="font-bold uppercase text-slate-500">
                  Built for candidates targeting
                </span>
                <span className="font-semibold text-slate-700">
                  APM Loops • AI PM Roles • Product Sense &amp; RCA
                </span>
              </div>
            </div>

            <HeroLiveCard />
          </div>

          {/* 3 KPI White Elevated Cards Row — bottom of Screenshot 1 */}
          <div className="relative mt-20 grid gap-5 md:grid-cols-3">
            {kpiCards.map((kpi) => (
              <div
                key={kpi.label}
                className="ns-white-card rounded-3xl px-7 py-6 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  {kpi.label}
                </p>
                <p className="mt-2.5 text-[30px] font-bold tracking-[-0.03em] text-slate-900">
                  {kpi.value}
                </p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-slate-500">
                  {kpi.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* PROBLEM / WHY SECTION — matched to Screenshot 2 top */}
      <section className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:py-24">
        <span className="ns-eyebrow">Why candidates switch to Northstar</span>
        <h2 className="mt-4 max-w-[740px] text-[34px] font-bold leading-[1.12] tracking-[-0.03em] text-slate-900 sm:text-[42px]">
          Generic mock practice creates blind spots for APM candidates.
        </h2>
        <p className="mt-3.5 max-w-[650px] text-[15.5px] leading-relaxed text-slate-600">
          Real loops reward structured scoping under pressure. When prep relies on flattering chatbots or uneven peer swaps, vague metrics sneak straight into your final round.
        </p>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {problemCards.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.title}
                className={`${card.cardClass} flex flex-col justify-between rounded-[26px] p-6 sm:p-7`}
              >
                <div>
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl shadow-sm ${card.iconBg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-[18.5px] font-bold tracking-tight text-slate-900">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-slate-700/85">
                    {card.body}
                  </p>
                </div>

                <blockquote className="mt-6 rounded-2xl border border-white/80 bg-white/75 px-4 py-3.5 text-[12.5px] italic leading-relaxed text-slate-600 shadow-sm backdrop-blur-sm">
                  {card.quote}
                </blockquote>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4 STEPS SECTION — matched to Screenshot 2 bottom */}
      <section
        id="how-it-works"
        className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-20"
      >
        <span className="ns-eyebrow">Four steps to Strong Hire</span>
        <h2 className="mt-4 max-w-[760px] text-[34px] font-bold leading-[1.12] tracking-[-0.03em] text-slate-900 sm:text-[42px]">
          Pick your track today, earn a calibrated scorecard in 25 minutes.
        </h2>
        <p className="mt-3.5 max-w-[660px] text-[15.5px] leading-relaxed text-slate-600">
          Northstar pairs a strict 4-pillar rubric with a dual-agent interviewer that scopes, reveals clues on merit, and grades every stage objectively—no coaching invoices required.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stepCards.map((step) => (
            <div
              key={step.num}
              className={`${step.cardClass} rounded-[26px] p-6 transition-transform duration-200 hover:-translate-y-0.5`}
            >
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-blue-500 text-sm font-bold text-white shadow-[0_6px_14px_rgba(79,70,229,0.28)]">
                  {step.num}
                </span>
                <h3 className="pt-0.5 text-[16px] font-bold leading-snug text-slate-900">
                  {step.title}
                </h3>
              </div>
              <p className="mt-4 text-[13.5px] leading-relaxed text-slate-700/85">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* PLAYBOOKS / TRACKS SECTION — matched to Screenshot 3 */}
      <section
        id="playbooks"
        className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:py-24"
      >
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <span className="ns-eyebrow">
              <Briefcase className="h-3.5 w-3.5" />
              Playbooks that land APM offers
            </span>
            <h2 className="mt-4 max-w-[680px] text-[34px] font-bold leading-[1.12] tracking-[-0.03em] text-slate-900 sm:text-[42px]">
              Proven mock flows for Product Sense, RCA, Metrics, and AI PM loops.
            </h2>
            <p className="mt-3 max-w-[620px] text-[15px] leading-relaxed text-slate-600">
              Every track carries hidden interviewer context, tailored probing rules, and Strong-Hire structural outlines tuned for Consumer Growth and B2B SaaS roles.
            </p>
          </div>

          <Link
            href="/practice"
            className="ns-btn-secondary inline-flex shrink-0 items-center gap-1.5 rounded-full px-5 py-2.5 text-[13.5px] font-semibold"
          >
            Explore all {totalPrompts} prompts
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {playbooks.map((pb) => {
            const Icon = pb.icon;
            return (
              <Link
                key={pb.id}
                href={`/practice?track=${pb.id}`}
                className={`${pb.cardClass} group flex flex-col justify-between rounded-[28px] p-7 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_22px_48px_rgba(79,70,229,0.14)]`}
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/90 bg-white/85 px-3 py-1 text-[11.5px] font-semibold text-slate-800 shadow-sm">
                    <Icon className="h-3.5 w-3.5 text-indigo-600" />
                    {pb.eyebrow}
                  </span>

                  <h3 className="mt-5 text-[23px] font-bold leading-[1.2] tracking-[-0.02em] text-slate-900">
                    {pb.headline}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-slate-700/85">
                    {pb.description}
                  </p>
                </div>

                <div className="mt-8 flex items-center justify-between pt-2">
                  <span className="text-[13px] font-bold text-indigo-700">
                    {pb.count} curated prompts • Launch track
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/75 text-slate-800 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* CALIBRATED RUBRIC PREVIEW */}
      <section className="mx-auto max-w-[1200px] px-4 pb-24 pt-6 sm:px-6">
        <div className="ns-white-card rounded-[32px] p-7 sm:p-10">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <span className="ns-eyebrow">Anti-Sycophancy Calibration</span>
              <h2 className="mt-3.5 text-[28px] font-bold tracking-[-0.03em] text-slate-900 sm:text-[34px]">
                Anchored examples stop flattering scores cold.
              </h2>
              <p className="mt-2 max-w-2xl text-[14.5px] text-slate-600">
                Agent B grades strictly at temperature = 0 against a 2.0 weak floor and a 4.5 Strong Hire ceiling. Missing metrics or segmentation automatically caps scores at ≤ 2.5 / 5.0.
              </p>
            </div>
            <Link
              href="/rubric"
              className="ns-btn-secondary inline-flex shrink-0 items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold"
            >
              Run 5× variance benchmark
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            <div className="rounded-3xl border border-rose-200/70 bg-rose-50/55 p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700">
                  2.0 / 5.0 • Weak Anchor
                </span>
                <span className="text-xs font-semibold text-rose-600">
                  Capped ≤ 2.5
                </span>
              </div>
              <p className="mt-3 text-[13.5px] italic leading-relaxed text-slate-700">
                “{ANCHORED_EXAMPLES.weak_2_0.excerpt}”
              </p>
              <p className="mt-3 text-xs leading-relaxed text-rose-900/80">
                <strong>Why capped:</strong> {ANCHORED_EXAMPLES.weak_2_0.why}
              </p>
            </div>

            <div className="rounded-3xl border border-emerald-200/80 bg-emerald-50/55 p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                  4.5 / 5.0 • Strong Hire Anchor
                </span>
                <span className="text-xs font-semibold text-emerald-700">
                  Calibrated Bar
                </span>
              </div>
              <p className="mt-3 text-[13.5px] italic leading-relaxed text-slate-700">
                “{ANCHORED_EXAMPLES.strong_4_5.excerpt}”
              </p>
              <p className="mt-3 text-xs leading-relaxed text-emerald-900/80">
                <strong>Why strong:</strong> {ANCHORED_EXAMPLES.strong_4_5.why}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#eef2ff] via-[#f5f3ff] to-[#e0f2fe] px-6 py-6 sm:flex-row sm:px-8">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Ready for your first time-boxed 25-minute mock?
              </h3>
              <p className="mt-0.5 text-sm text-slate-600">
                Zero setup required. Works with voice or text right in your browser.
              </p>
            </div>
            <Link
              href="/practice"
              className="ns-btn-primary shrink-0 rounded-full px-6 py-3 text-sm font-semibold"
            >
              Launch Northstar Studio
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
