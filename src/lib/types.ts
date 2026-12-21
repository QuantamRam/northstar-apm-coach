export type InterviewTrack =
  | "product-sense"
  | "rca"
  | "metrics"
  | "ai-strategy";

export type CompanyStyle = "consumer-growth" | "b2b-saas";

export type DifficultyLevel = "apm-entry" | "senior-apm" | "bar-raiser";

export type InterviewStageIndex = 0 | 1 | 2 | 3 | 4;

export interface StageDefinition {
  index: InterviewStageIndex;
  shortLabel: string;
  label: string;
  objective: string;
  targetMinutes: number;
  probingFocus: string;
  sampleQuestion: string;
  minSolutionWords: number;
}

export interface HiddenClue {
  id: string;
  topic: string;
  triggerKeywords: string[];
  clueText: string;
}

export interface PublicPrompt {
  id: string;
  slug: string;
  title: string;
  track: InterviewTrack;
  companyStyle: CompanyStyle;
  difficulty: DifficultyLevel;
  companyArchetype: string;
  promptStatement: string;
  durationMinutes: number;
  tags: string[];
  hasHiddenRootCause: boolean;
  clueCount: number;
  recommendedPersona: "apm-applicant" | "ai-pm-builder";
}

export interface ServerPrompt extends PublicPrompt {
  hiddenContext: {
    summary: string;
    trueRootCause?: string;
    keyConstraints: string[];
    clues: HiddenClue[];
    idealMetrics: string[];
    idealGuardrails: string[];
    idealSegments: string[];
    aiEvalChecklist?: string[];
  };
  strongHireOutline: {
    stage: InterviewStageIndex;
    stageLabel: string;
    summary: string;
    bulletPoints: string[];
    samplePhrasing: string;
  }[];
}

export interface InterviewTurn {
  id: string;
  role: "interviewer" | "candidate";
  content: string;
  stage: InterviewStageIndex;
  timestamp: string;
  inputMode?: "text" | "voice";
  latencyMs?: number;
  wordCount: number;
  engine?: EngineKind;
  metadata?: {
    probeType?: string;
    unlockedClueId?: string;
    unlockedClueTopic?: string;
    guardrailTriggered?: "too-short" | "off-topic" | "anti-ramble" | null;
    stageAdvanced?: boolean;
  };
}

export type EngineKind = "openai" | "gemini" | "calibrated-local";

export type PillarKey =
  | "problemFraming"
  | "structuredExecution"
  | "metricRigor"
  | "tradeoffDepth";

export interface PillarScore {
  key: PillarKey;
  name: string;
  score: number; // 1.0 - 5.0 (step 0.5 or 0.1)
  cappedBy?: string | null;
  band: "Strong Hire" | "Hire" | "Leaning No Hire" | "No Hire";
  rationale: string;
  evidenceSummary: string;
  nextStepTip: string;
}

export interface QuoteHighlight {
  id: string;
  quote: string;
  stage: InterviewStageIndex;
  sentiment: "strength" | "gap";
  pillar: PillarKey;
  annotation: string;
}

export interface StageComparison {
  stage: InterviewStageIndex;
  stageLabel: string;
  candidateSummary: string;
  strongHireStructure: string;
  upgradeDelta: string;
}

export interface RecommendedDrill {
  pillar: PillarKey;
  pillarName: string;
  targetStage: InterviewStageIndex;
  targetStageLabel: string;
  reason: string;
  drillPromptId: string;
  drillPromptTitle: string;
  focusPrompt: string;
  estimatedMinutes: number;
}

export interface Scorecard {
  sessionId: string;
  promptId: string;
  generatedAt: string;
  latencyMs: number;
  engine: EngineKind;
  temperature: number;
  overallScore: number; // 1.0 - 5.0
  verdict: "Strong Hire" | "Hire" | "Leaning No Hire" | "No Hire";
  executiveSummary: string;
  calibrationNotes: string[];
  pillars: Record<PillarKey, PillarScore>;
  quoteHighlights: QuoteHighlight[];
  stageComparisons: StageComparison[];
  recommendedDrill: RecommendedDrill;
  hiddenContextReveal?: {
    summary: string;
    trueRootCause?: string;
    cluesUnlocked: { id: string; topic: string; clueText: string; unlocked: boolean }[];
  };
  personaAudit: {
    totalInterviewerTurns: number;
    turnsUnder60Words: number;
    turnsEndingWithQuestion: number;
    adherenceRate: number;
    avgLatencyMs: number;
  };
}

export interface InterviewSession {
  id: string;
  promptId: string;
  promptTitle: string;
  track: InterviewTrack;
  companyStyle: CompanyStyle;
  difficulty: DifficultyLevel;
  mode: "full" | "drill";
  drillStage?: InterviewStageIndex;
  status: "active" | "completed";
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  durationSeconds: number;
  remainingSeconds: number;
  currentStage: InterviewStageIndex;
  unlockedClueIds: string[];
  turns: InterviewTurn[];
  scorecard?: Scorecard;
  candidateName?: string;
}

export interface CandidateProfile {
  name: string;
  email: string;
  persona: "apm-applicant" | "ai-pm-builder";
  targetDate?: string;
}

export const INTERVIEW_STAGES: StageDefinition[] = [
  {
    index: 0,
    shortLabel: "Clarify",
    label: "Clarifying Questions",
    objective: "Scope the goal, platform, geography, constraints, and timeline before jumping to solutions.",
    targetMinutes: 3,
    probingFocus: "Goal clarity & diagnostic questions",
    sampleQuestion: "What constraints or success criteria should we clarify first?",
    minSolutionWords: 8,
  },
  {
    index: 1,
    shortLabel: "Users",
    label: "User Segmentation",
    objective: "Break the audience into distinct segments and prioritize one high-leverage target group.",
    targetMinutes: 4,
    probingFocus: "MECE segments & prioritization rationale",
    sampleQuestion: "Which specific user segment should we prioritize first, and why?",
    minSolutionWords: 15,
  },
  {
    index: 2,
    shortLabel: "Pain Points",
    label: "Pain Points & Root Cause",
    objective: "Isolate core friction points, hypotheses, or diagnostic evidence before proposing fixes.",
    targetMinutes: 5,
    probingFocus: "Depth of empathy / causal isolation",
    sampleQuestion: "What is the sharpest pain point or highest-likelihood hypothesis here?",
    minSolutionWords: 15,
  },
  {
    index: 3,
    shortLabel: "Solutions",
    label: "Solutions & Prioritization",
    objective: "Propose distinct options, size impact vs. effort, and commit to an MVP roadmap.",
    targetMinutes: 7,
    probingFocus: "Prioritization rigor & AI/tech feasibility",
    sampleQuestion: "Which concrete MVP solution would you ship first and what would you cut?",
    minSolutionWords: 15,
  },
  {
    index: 4,
    shortLabel: "Metrics",
    label: "Metrics & Tradeoffs",
    objective: "Define a North Star metric, supporting KPIs, guardrails, launch risks, and edge cases.",
    targetMinutes: 6,
    probingFocus: "Metric precision, guardrails & tradeoffs",
    sampleQuestion: "What North Star metric, guardrail, and biggest failure mode will you watch?",
    minSolutionWords: 15,
  },
];

export const TRACK_META: Record<
  InterviewTrack,
  {
    id: InterviewTrack;
    label: string;
    shortLabel: string;
    eyebrow: string;
    headline: string;
    description: string;
    statText: string;
    badgeTone: string;
  }
> = {
  "product-sense": {
    id: "product-sense",
    label: "Product Sense & Design",
    shortLabel: "Product Sense",
    eyebrow: "Product Sense & Design",
    headline: "Design high-leverage products without jumping straight to UI.",
    description:
      "Force clean scoping, MECE user segmentation, painful job isolation, MVP prioritization, and measurable launch criteria.",
    statText: "7 curated prompts • End-to-end loops",
    badgeTone: "indigo",
  },
  rca: {
    id: "rca",
    label: "Root Cause Analysis (RCA)",
    shortLabel: "RCA",
    eyebrow: "Root Cause Analysis",
    headline: "Diagnose metric drops through hidden-clue investigation.",
    description:
      "The interviewer holds a real underlying failure—like an Android SDK regression—and reveals clues only when you ask sharp diagnostic questions.",
    statText: "7 hidden-clue cases • Live diagnostics",
    badgeTone: "sky",
  },
  metrics: {
    id: "metrics",
    label: "Metrics & Execution",
    shortLabel: "Metrics",
    eyebrow: "Metrics & Execution",
    headline: "Stop saying 'improve engagement' and defend real guardrails.",
    description:
      "Sharpen North Star metric trees, counterfactuals, cannibalization checks, experiment design, and ship-vs-hold tradeoff calls.",
    statText: "7 execution prompts • Metric rigor",
    badgeTone: "violet",
  },
  "ai-strategy": {
    id: "ai-strategy",
    label: "AI Product Strategy",
    shortLabel: "AI Strategy",
    eyebrow: "AI Product Strategy",
    headline: "Pressure-test latency, evals, and failure modes like an AI PM.",
    description:
      "Practice LLM/agent product prompts that demand grounding, hallucination budgets, p95 latency targets, human-in-the-loop fallbacks, and unit economics.",
    statText: "7 AI PM prompts • Evals & safety",
    badgeTone: "fuchsia",
  },
};

export const PILLAR_LABELS: Record<PillarKey, string> = {
  problemFraming: "Problem Framing & User Empathy",
  structuredExecution: "Structured Execution & Prioritization",
  metricRigor: "Metric Rigor & Guardrails",
  tradeoffDepth: "Tradeoff & Edge-Case Depth",
};

export const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  "apm-entry": "APM Entry",
  "senior-apm": "Senior APM / AI PM",
  "bar-raiser": "Bar Raiser",
};

export const COMPANY_STYLE_LABELS: Record<CompanyStyle, string> = {
  "consumer-growth": "Consumer Growth",
  "b2b-saas": "B2B SaaS",
};
