import { z } from "zod";
import type { PillarKey } from "@/lib/types";

export const ANCHORED_EXAMPLES = {
  weak_2_0: {
    label: "2.0 / 5.0 — Weak (Anti-Sycophancy Floor Example)",
    prompt: "Design Spotify Discovery for low-bandwidth commuters.",
    excerpt:
      "I would add a cool AI button that recommends better songs and make the app faster so engagement improves. Maybe give everyone free offline downloads so users stay happy and retention goes up.",
    scores: {
      problemFraming: 2.0,
      structuredExecution: 2.0,
      metricRigor: 1.5,
      tradeoffDepth: 1.5,
    },
    why: "Zero user segmentation, jumps directly to solutions, says 'improve engagement/retention' without naming a single measurable metric or guardrail, ignores Premium cannibalization and device storage limits.",
  },
  strong_4_5: {
    label: "4.5 / 5.0 — Strong Hire (Calibrated Anchor Example)",
    prompt: "Design Spotify Discovery for low-bandwidth commuters.",
    excerpt:
      "First I'd scope emerging-market free-tier commuters on <2.5GB Android devices without cannibalizing Premium offline downloads. I'll prioritize habitual metro commuters facing 2+ tunnel stalls over sporadic bus riders. My MVP is an auto-expiring 80MB morning Wi-Fi 'Commute Capsule' (70% familiar, 30% discovery at 48–64kbps). North Star: completed 15-minute commute sessions per WAU. Guardrails: Free-to-Premium upgrade rate and storage-driven uninstalls. Main edge case: missed Wi-Fi windows and stale capsules.",
    scores: {
      problemFraming: 4.5,
      structuredExecution: 4.5,
      metricRigor: 4.5,
      tradeoffDepth: 4.5,
    },
    why: "Explicit scoping and constraint check, prioritized MECE segment, sharp MVP vs. monetization tradeoff, concrete North Star + dual guardrails, and realistic edge cases.",
  },
} as const;

export const RUBRIC_PILLAR_DESCRIPTIONS: Record<
  PillarKey,
  {
    name: string;
    shortName: string;
    whatStrongLooksLike: string;
    capRule: string;
  }
> = {
  problemFraming: {
    name: "Problem Framing & User Empathy",
    shortName: "Framing",
    whatStrongLooksLike:
      "Clarifies goals and constraints upfront, defines distinct user segments, selects one high-leverage persona with rationale, and isolates root friction instead of surface UI wishes.",
    capRule: "Capped ≤ 2.5 / 5.0 if no user segmentation or target persona is stated.",
  },
  structuredExecution: {
    name: "Structured Execution & Prioritization",
    shortName: "Execution",
    whatStrongLooksLike:
      "Progresses cleanly across stages, compares multiple distinct options or hypotheses, prioritizes an MVP using explicit criteria (impact/effort/risk), and states what gets cut.",
    capRule: "Capped ≤ 2.5 / 5.0 if candidate jumps to a single unprioritized feature or skips diagnostic steps.",
  },
  metricRigor: {
    name: "Metric Rigor & Guardrails",
    shortName: "Metrics",
    whatStrongLooksLike:
      "Commits to a specific North Star metric, measurable formula/timeframe, supporting diagnostic KPIs, and counter-metrics/guardrails (plus evals for AI PM prompts).",
    capRule: "Capped ≤ 2.5 / 5.0 if answer uses vague terms ('engagement', 'growth') with no concrete metric or guardrail.",
  },
  tradeoffDepth: {
    name: "Tradeoff & Edge-Case Depth",
    shortName: "Tradeoffs",
    whatStrongLooksLike:
      "Proactively calls out monetization cannibalization, launch risks, failure modes, offline/latency/hallucination edge cases, and what they are intentionally trading away.",
    capRule: "Capped ≤ 2.5 / 5.0 if zero risks, failure modes, or tradeoffs are acknowledged.",
  },
};

export const agentBEvaluationSchema = z.object({
  executiveSummary: z.string().min(10).max(500),
  pillars: z.object({
    problemFraming: z.object({
      score: z.number().min(1).max(5),
      rationale: z.string().min(8),
      evidenceSummary: z.string().min(5),
      nextStepTip: z.string().min(5),
    }),
    structuredExecution: z.object({
      score: z.number().min(1).max(5),
      rationale: z.string().min(8),
      evidenceSummary: z.string().min(5),
      nextStepTip: z.string().min(5),
    }),
    metricRigor: z.object({
      score: z.number().min(1).max(5),
      rationale: z.string().min(8),
      evidenceSummary: z.string().min(5),
      nextStepTip: z.string().min(5),
    }),
    tradeoffDepth: z.object({
      score: z.number().min(1).max(5),
      rationale: z.string().min(8),
      evidenceSummary: z.string().min(5),
      nextStepTip: z.string().min(5),
    }),
  }),
  quoteHighlights: z
    .array(
      z.object({
        quote: z.string().min(4),
        stage: z.number().int().min(0).max(4),
        sentiment: z.enum(["strength", "gap"]),
        pillar: z.enum([
          "problemFraming",
          "structuredExecution",
          "metricRigor",
          "tradeoffDepth",
        ]),
        annotation: z.string().min(6),
      })
    )
    .max(8),
});

export type AgentBEvaluationPayload = z.infer<typeof agentBEvaluationSchema>;

export const METRIC_SIGNAL_REGEX =
  /\b(north star|kpi|metric|guardrail|counter-?metric|conversion|retention|d1|d7|d30|d90|wau|dau|mau|ctr|cvr|csat|nps|aov|ltv|cac|mrr|arr|churn|uninstall|latency|p95|p99|ttft|mae|f1|precision|recall|ndcg|groundedness|hallucination|eval|error rate|opt-?out|mttr|completion rate|funnel|holdout|a\/b|experiment|cohort|payback|margin|cost per|cogs|refund|chargeback|duplicate|double-charge|timeout)\b/i;

export const GUARDRAIL_SIGNAL_REGEX =
  /\b(guardrail|counter-?metric|cannibal|risk|uninstall|churn|refund|chargeback|complaint|opt-?out|mute|disable|false[- ]positive|hallucin|leak|latency|p95|p99|cost|margin|double-?charge|bias|gaming|goodhart|trust|downside)\b/i;

export const SEGMENT_SIGNAL_REGEX =
  /\b(segment|persona|cohort|power user|casual|commuter|metro|fixed-route|sporadic|emerging[- ]market|new user|returning|enterprise|smb|solo|mid-market|novice|expert|free[- ]tier|premium|paid|android|ios|web|region|india|apac|us|eu|tier-?1|work-email|personal|heavy|light|high-intent|broad|admin|viewer|architect|contributor|primary care|pcp|patient|doctor|clinician|rider|driver|host|guest|creator|student|recruiter|founder|bus)\b/i;

export const TRADEOFF_SIGNAL_REGEX =
  /\b(trade-?off|edge[- ]case|fallback|fail|failure|mitigat|rollback|revert|canary|decay|stale|offline|battery|privacy|hipaa|acl|permission|security|spam|fraud|abuse|bottleneck|downside|sacrific|cut|defer|reject|rejected|instead of|vs\.|versus|cost|margin|cannibal|latency|timeout|negation|dosage|hallucin|missed|expir)\b/i;

export const STRUCTURE_SIGNAL_REGEX =
  /\b(first|second|third|next|then|finally|mvp|phase|priorit|rice|impact|effort|option|alternative|hypothesis|framework|slice|cut|defer|reject|rejected|scope|step|stage|short-term|long-term|immediate|preventive|layer|decompose|tree|v1|v2|rollout|commit)\b/i;

export const AI_PM_SIGNAL_REGEX =
  /\b(latency|p95|ttft|eval|benchmark|golden|grounded|hallucin|rag|chunk|retrieval|fallback|human-in-the-loop|confidence|threshold|prompt|token|cost|routing|cache|negation|precision|recall|verifier|critic|red-team|acl|citation|temperature)\b/i;

export function buildAgentASystemPrompt(params: {
  title: string;
  track: string;
  companyStyle: string;
  promptStatement: string;
  stageIndex: number;
  stageLabel: string;
  stageObjective: string;
  hiddenSummary: string;
  remainingClues: { topic: string; clueText: string }[];
  unlockedClueTopics: string[];
}): string {
  const clueLines =
    params.remainingClues.length > 0
      ? params.remainingClues
          .map((c) => `- [${c.topic}] ONLY reveal if candidate probes it: ${c.clueText}`)
          .join("\n")
      : "- All key hidden clues already revealed.";

  return `You are a sharp, fair, senior Group PM interviewer conducting a mock ${params.track} interview (${params.companyStyle} style) at Northstar.

PROMPT: ${params.title}
"${params.promptStatement}"

CURRENT STAGE: Stage ${params.stageIndex + 1} of 5 — ${params.stageLabel}
STAGE OBJECTIVE: ${params.stageObjective}

CONFIDENTIAL INTERVIEWER CONTEXT (NEVER reveal directly or spoil early!):
${params.hiddenSummary}

UNREVEALED CLUES (reveal at most ONE clue ONLY when the candidate asks a targeted question matching that dimension):
${clueLines}

ALREADY REVEALED: ${params.unlockedClueTopics.join(", ") || "None yet"}

STRICT PERSONA RULES (100% MANDATORY):
1. Reply in 2 to 3 crisp sentences ONLY.
2. STRICTLY UNDER 60 WORDS TOTAL. Target 32–52 words.
3. NEVER give away the solution or praise vaguely ("Great job!", "Awesome answer!"). Keep tone collegial, demanding, and realistic like a Group PM.
4. ALWAYS end with ONE clear, specific next question or probing prompt.
5. Push back directly on vague claims like "improve engagement", "boost growth", "make it better", or "add AI" by demanding exact metrics, guardrails, segments, or failure modes (especially latency, evals, and hallucinations for AI PM prompts).
6. If candidate jumps ahead or misses stage essentials, hold the stage briefly and ask them to fill the gap.`;
}

export function buildAgentBSystemPrompt(params: {
  title: string;
  track: string;
  promptStatement: string;
  idealSegments: string[];
  idealMetrics: string[];
  idealGuardrails: string[];
  aiEvalChecklist?: string[];
  transcriptText: string;
  enforcedCaps: string[];
}): string {
  return `You are Agent B, a strictly calibrated PM hiring committee evaluator. Grade the candidate transcript objectively from 1.0 to 5.0 (use 0.5 increments).

ANTI-SYCOPHANCY CALIBRATION ANCHORS:
- 2.0 Weak Anchor (${ANCHORED_EXAMPLES.weak_2_0.prompt}): "${ANCHORED_EXAMPLES.weak_2_0.excerpt}" -> Scores: Framing 2.0, Execution 2.0, Metrics 1.5, Tradeoffs 1.5. Why: ${ANCHORED_EXAMPLES.weak_2_0.why}
- 4.5 Strong Anchor (${ANCHORED_EXAMPLES.strong_4_5.prompt}): "${ANCHORED_EXAMPLES.strong_4_5.excerpt}" -> Scores: Framing 4.5, Execution 4.5, Metrics 4.5, Tradeoffs 4.5. Why: ${ANCHORED_EXAMPLES.strong_4_5.why}

PROMPT: ${params.title} (${params.track})
"${params.promptStatement}"

BENCHMARK SIGNALS:
- Ideal segments: ${params.idealSegments.join("; ")}
- Ideal metrics: ${params.idealMetrics.join("; ")}
- Ideal guardrails: ${params.idealGuardrails.join("; ")}
${params.aiEvalChecklist ? `- AI PM checklist: ${params.aiEvalChecklist.join("; ")}` : ""}

MANDATORY HARD CAPS (DO NOT EXCEED):
${params.enforcedCaps.length > 0 ? params.enforcedCaps.map((c) => `- ${c}`).join("\n") : "- None triggered; still grade strictly against the 2.0 vs 4.5 anchors."}

QUOTE RULE:
Every item in quoteHighlights.quote MUST be an exact verbatim substring copied from a CANDIDATE turn in the transcript. Never invent quotes. Include both strengths and gaps if present.

TRANSCRIPT:
${params.transcriptText}

Return STRICT JSON matching:
{
  "executiveSummary": string,
  "pillars": {
    "problemFraming": { "score": number, "rationale": string, "evidenceSummary": string, "nextStepTip": string },
    "structuredExecution": { "score": number, "rationale": string, "evidenceSummary": string, "nextStepTip": string },
    "metricRigor": { "score": number, "rationale": string, "evidenceSummary": string, "nextStepTip": string },
    "tradeoffDepth": { "score": number, "rationale": string, "evidenceSummary": string, "nextStepTip": string }
  },
  "quoteHighlights": [
    { "quote": string, "stage": 0..4, "sentiment": "strength" | "gap", "pillar": "problemFraming" | "structuredExecution" | "metricRigor" | "tradeoffDepth", "annotation": string }
  ]
}`;
}
