import {
  INTERVIEW_STAGES,
  PILLAR_LABELS,
  type InterviewSession,
  type PillarKey,
  type PillarScore,
  type QuoteHighlight,
  type RecommendedDrill,
  type Scorecard,
  type ServerPrompt,
  type StageComparison,
} from "@/lib/types";
import {
  countWords,
  generateId,
  isGibberishOrOffTopic,
  roundHalf,
  roundTenth,
  scoreToBand,
} from "@/lib/utils";
import {
  AI_PM_SIGNAL_REGEX,
  GUARDRAIL_SIGNAL_REGEX,
  METRIC_SIGNAL_REGEX,
  RUBRIC_PILLAR_DESCRIPTIONS,
  SEGMENT_SIGNAL_REGEX,
  STRUCTURE_SIGNAL_REGEX,
  TRADEOFF_SIGNAL_REGEX,
} from "./rubric";

function countMatches(text: string, regex: RegExp): number {
  const global = new RegExp(regex.source, "gi");
  const matches = text.match(global);
  return matches ? new Set(matches.map((m) => m.toLowerCase())).size : 0;
}

function extractVerbatimSnippet(text: string, maxLen = 155): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLen) return cleaned;
  const sentences = cleaned.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [cleaned];
  if (sentences[0] && sentences[0].trim().length >= 24 && sentences[0].trim().length <= maxLen) {
    return sentences[0].trim();
  }
  return `${cleaned.slice(0, maxLen - 3).trim()}...`;
}

export function buildPersonaAudit(session: InterviewSession) {
  const interviewerTurns = session.turns.filter((t) => t.role === "interviewer");
  const total = interviewerTurns.length || 1;
  const under60 = interviewerTurns.filter((t) => t.wordCount <= 60).length;
  const endingQ = interviewerTurns.filter((t) => t.content.trim().endsWith("?")).length;
  const latencies = interviewerTurns
    .map((t) => t.latencyMs)
    .filter((ms): ms is number => typeof ms === "number" && ms > 0);
  const avgLatencyMs =
    latencies.length > 0
      ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length)
      : 0;

  return {
    totalInterviewerTurns: interviewerTurns.length,
    turnsUnder60Words: under60,
    turnsEndingWithQuestion: endingQ,
    adherenceRate: Math.round(((under60 + endingQ) / (total * 2)) * 100),
    avgLatencyMs,
  };
}

export function buildStageComparisons(
  session: InterviewSession,
  prompt: ServerPrompt
): StageComparison[] {
  return prompt.strongHireOutline.map((outline) => {
    const candidateTurns = session.turns.filter(
      (t) => t.role === "candidate" && t.stage === outline.stage
    );
    const combined = candidateTurns.map((t) => t.content.trim()).join(" ");
    const candidateSummary = combined
      ? extractVerbatimSnippet(combined, 230)
      : "No response recorded for this stage—skipped or ran out of time.";

    let upgradeDelta = "";
    if (!combined) {
      upgradeDelta = `Add a crisp 40–70 word answer covering ${outline.stageLabel.toLowerCase()} before advancing.`;
    } else if (outline.stage === 4 && !GUARDRAIL_SIGNAL_REGEX.test(combined)) {
      upgradeDelta = "Pair your primary metric with an explicit guardrail and one failure-mode edge case.";
    } else if (outline.stage === 1 && !SEGMENT_SIGNAL_REGEX.test(combined)) {
      upgradeDelta = "Break the audience into 2–3 MECE segments and state why you pick one over the others.";
    } else if (outline.stage === 3 && !STRUCTURE_SIGNAL_REGEX.test(combined)) {
      upgradeDelta = "Present 2–3 options explicitly, name your MVP criterion, and state what gets cut for v1.";
    } else if (prompt.track === "ai-strategy" && outline.stage >= 3 && !AI_PM_SIGNAL_REGEX.test(combined)) {
      upgradeDelta = "Quantify p95 latency, golden eval benchmark, and human-in-the-loop fallback behavior.";
    } else {
      upgradeDelta = "Sharpen phrasing to lead with the decision line first, backed by one concrete constraint or number.";
    }

    return {
      stage: outline.stage,
      stageLabel: outline.stageLabel,
      candidateSummary,
      strongHireStructure: `${outline.summary} ${outline.bulletPoints.join(" • ")} Example: "${outline.samplePhrasing}"`,
      upgradeDelta,
    };
  });
}

export function buildRecommendedDrill(
  pillars: Record<PillarKey, PillarScore>,
  currentPrompt: ServerPrompt,
  allPrompts: ServerPrompt[]
): RecommendedDrill {
  const ordered = (Object.values(pillars) as PillarScore[]).sort((a, b) => a.score - b.score);
  const weakest = ordered[0];

  const stageByPillar: Record<PillarKey, 0 | 1 | 2 | 3 | 4> = {
    problemFraming: 1,
    structuredExecution: 3,
    metricRigor: 4,
    tradeoffDepth: 4,
  };
  const targetStage = stageByPillar[weakest.key];
  const stageDef = INTERVIEW_STAGES[targetStage];

  const sibling =
    allPrompts.find((p) => p.id !== currentPrompt.id && p.track === currentPrompt.track) ??
    allPrompts.find((p) => p.id !== currentPrompt.id) ??
    currentPrompt;

  return {
    pillar: weakest.key,
    pillarName: PILLAR_LABELS[weakest.key],
    targetStage,
    targetStageLabel: stageDef.label,
    reason: `Lowest-scoring pillar at ${weakest.score.toFixed(1)}/5.0${
      weakest.cappedBy ? ` (${weakest.cappedBy})` : ""
    }. Targeted 5-minute drill builds crisp ${stageDef.shortLabel.toLowerCase()} reflexes.`,
    drillPromptId: sibling.id,
    drillPromptTitle: sibling.title,
    focusPrompt: weakest.nextStepTip,
    estimatedMinutes: 6,
  };
}

export function detectAntiSycophancyCaps(
  session: InterviewSession,
  prompt: ServerPrompt
) {
  const candidateTurns = session.turns.filter((t) => t.role === "candidate");
  const fullText = candidateTurns.map((t) => t.content).join(" \n ");
  const totalWords = countWords(fullText);
  const meaningfulTurns = candidateTurns.filter((t) => !isGibberishOrOffTopic(t.content));

  const caps: Partial<Record<PillarKey, { max: number; reason: string }>> = {};
  const notes: string[] = [];

  if (totalWords < 25 || meaningfulTurns.length === 0) {
    caps.problemFraming = { max: 1.5, reason: "Insufficient / off-topic transcript (< 25 words)" };
    caps.structuredExecution = { max: 1.5, reason: "Insufficient / off-topic transcript (< 25 words)" };
    caps.metricRigor = { max: 1.5, reason: "Insufficient / off-topic transcript (< 25 words)" };
    caps.tradeoffDepth = { max: 1.5, reason: "Insufficient / off-topic transcript (< 25 words)" };
    notes.push("Anti-sycophancy floor applied: transcript under 25 meaningful words is capped at 1.5/5.");
    return { caps, notes, fullText, totalWords, candidateTurns };
  }

  if (!SEGMENT_SIGNAL_REGEX.test(fullText)) {
    caps.problemFraming = {
      max: 2.5,
      reason: "Capped ≤ 2.5: no distinct user segmentation named",
    };
    notes.push("Problem Framing capped ≤ 2.5/5 because no clear user segmentation or persona appeared.");
  }

  if (!METRIC_SIGNAL_REGEX.test(fullText)) {
    caps.metricRigor = {
      max: 2.5,
      reason: "Capped ≤ 2.5: no measurable metric or guardrail cited",
    };
    notes.push("Metric Rigor capped ≤ 2.5/5 because no concrete metric or guardrail was defined.");
  }

  if (!TRADEOFF_SIGNAL_REGEX.test(fullText)) {
    caps.tradeoffDepth = {
      max: 2.5,
      reason: "Capped ≤ 2.5: no risks, tradeoffs, or edge cases discussed",
    };
    notes.push("Tradeoff Depth capped ≤ 2.5/5 because zero failure modes or tradeoffs were raised.");
  }

  if (
    prompt.track === "ai-strategy" &&
    !AI_PM_SIGNAL_REGEX.test(fullText)
  ) {
    caps.tradeoffDepth = {
      max: Math.min(caps.tradeoffDepth?.max ?? 2.5, 2.5),
      reason: "Capped ≤ 2.5: AI PM prompt omitted latency, evals, or failure modes",
    };
    notes.push("AI PM calibration cap: missing latency, eval harness, or hallucination failure modes.");
  }

  return { caps, notes, fullText, totalWords, candidateTurns };
}

export function applyHardCaps(
  pillars: Record<PillarKey, PillarScore>,
  caps: Partial<Record<PillarKey, { max: number; reason: string }>>
): Record<PillarKey, PillarScore> {
  const keys: PillarKey[] = [
    "problemFraming",
    "structuredExecution",
    "metricRigor",
    "tradeoffDepth",
  ];
  const out = { ...pillars };
  for (const key of keys) {
    const cap = caps[key];
    const p = { ...out[key] };
    p.score = roundHalf(p.score);
    if (cap && p.score > cap.max) {
      p.score = cap.max;
      p.cappedBy = cap.reason;
    } else if (cap && !p.cappedBy) {
      p.cappedBy = cap.reason;
    }
    p.band = scoreToBand(p.score);
    out[key] = p;
  }
  return out;
}

export function runLocalEvaluator(params: {
  session: InterviewSession;
  prompt: ServerPrompt;
  allPrompts: ServerPrompt[];
  latencyMs?: number;
}): Scorecard {
  const { session, prompt, allPrompts, latencyMs = 14 } = params;
  const { caps, notes, fullText, totalWords, candidateTurns } =
    detectAntiSycophancyCaps(session, prompt);

  const stagesCovered = new Set(
    candidateTurns
      .filter((t) => !isGibberishOrOffTopic(t.content))
      .map((t) => t.stage)
  ).size;

  const segHits = countMatches(fullText, SEGMENT_SIGNAL_REGEX);
  const structHits = countMatches(fullText, STRUCTURE_SIGNAL_REGEX);
  const metricHits = countMatches(fullText, METRIC_SIGNAL_REGEX);
  const guardHits = countMatches(fullText, GUARDRAIL_SIGNAL_REGEX);
  const tradeoffHits = countMatches(fullText, TRADEOFF_SIGNAL_REGEX);
  const aiHits = countMatches(fullText, AI_PM_SIGNAL_REGEX);
  const questionMarks = (fullText.match(/\?/g) ?? []).length;

  const hasClueBonus = prompt.hasHiddenRootCause
    ? Math.min(0.8, session.unlockedClueIds.length * 0.25)
    : 0;

  const isDrill = session.mode === "drill";
  const stageCredit = isDrill
    ? Math.min(1.0, (segHits >= 1 ? 0.5 : 0) + (structHits >= 1 ? 0.5 : 0))
    : Math.min(1.2, stagesCovered * 0.25);

  // Compute raw calibrated scores (anchored strictly: weak essays ~1.5–2.0, Strong Hire ~4.3–4.8)
  const rawFraming =
    1.5 +
    (questionMarks > 0 ? 0.65 : isDrill && segHits >= 2 ? 0.45 : 0) +
    Math.min(1.65, segHits * 0.52) +
    (isDrill ? (segHits >= 2 ? 0.65 : 0) : stagesCovered >= 3 ? 0.7 : stagesCovered >= 2 ? 0.35 : 0) +
    hasClueBonus * 0.5;

  const rawExecution =
    1.5 +
    stageCredit +
    Math.min(1.6, structHits * 0.42) +
    (totalWords >= 100 ? 0.55 : totalWords >= 55 ? 0.35 : 0) +
    hasClueBonus * 0.5;

  const rawMetrics =
    1.5 +
    Math.min(1.9, metricHits * 0.45) +
    Math.min(1.3, guardHits * 0.55) +
    (prompt.track === "ai-strategy" ? Math.min(0.6, aiHits * 0.25) : 0);

  const rawTradeoffs =
    1.5 +
    Math.min(2.1, tradeoffHits * 0.48) +
    Math.min(1.0, guardHits * 0.4) +
    (prompt.track === "ai-strategy" ? Math.min(0.75, aiHits * 0.28) : 0);

  let pillars: Record<PillarKey, PillarScore> = {
    problemFraming: {
      key: "problemFraming",
      name: RUBRIC_PILLAR_DESCRIPTIONS.problemFraming.name,
      score: roundHalf(rawFraming),
      band: scoreToBand(roundHalf(rawFraming)),
      rationale:
        segHits > 0
          ? `Identified ${segHits} segmentation/persona cue(s) and ${questionMarks > 0 ? "asked clarifying questions upfront" : "could open with sharper scoping questions"}.`
          : "No clear user segmentation or persona prioritization appeared in your transcript.",
      evidenceSummary:
        questionMarks > 0
          ? `Clarifying questions asked: ${questionMarks} • Stage coverage: ${stagesCovered}/5.`
          : `Zero clarifying questions recorded • Stage coverage: ${stagesCovered}/5.`,
      nextStepTip:
        "Open with 2 targeted scoping questions, split the audience into 2–3 MECE segments, and explicitly defend why you picked one first.",
    },
    structuredExecution: {
      key: "structuredExecution",
      name: RUBRIC_PILLAR_DESCRIPTIONS.structuredExecution.name,
      score: roundHalf(rawExecution),
      band: scoreToBand(roundHalf(rawExecution)),
      rationale:
        structHits >= 2
          ? `Used structured progression cues across ${stagesCovered}/5 stages with clear prioritization framing.`
          : `Covered ${stagesCovered}/5 stages; lacked crisp option comparisons or explicit MVP cut criteria.`,
      evidenceSummary: `Total words: ${totalWords} • Structure signals: ${structHits} • Clues unlocked: ${session.unlockedClueIds.length}/${prompt.clueCount}.`,
      nextStepTip:
        "Compare 2–3 distinct options using impact vs. effort and state what you intentionally cut from v1.",
    },
    metricRigor: {
      key: "metricRigor",
      name: RUBRIC_PILLAR_DESCRIPTIONS.metricRigor.name,
      score: roundHalf(rawMetrics),
      band: scoreToBand(roundHalf(rawMetrics)),
      rationale:
        metricHits > 0 && guardHits > 0
          ? `Paired measurable primary metrics (${metricHits} signal(s)) with explicit guardrail awareness (${guardHits} signal(s)).`
          : metricHits > 0
          ? `Named primary metric cues (${metricHits}), but guardrails/counter-metrics need sharper definition.`
          : "Relied on vague outcome phrasing without defining a measurable North Star or guardrail.",
      evidenceSummary: `Metric keywords: ${metricHits} • Guardrail cues: ${guardHits}${
        prompt.track === "ai-strategy" ? ` • AI eval cues: ${aiHits}` : ""
      }.`,
      nextStepTip:
        "Commit to one North Star metric (numerator + denominator + window) plus two counter-metrics that catch unintended harm.",
    },
    tradeoffDepth: {
      key: "tradeoffDepth",
      name: RUBRIC_PILLAR_DESCRIPTIONS.tradeoffDepth.name,
      score: roundHalf(rawTradeoffs),
      band: scoreToBand(roundHalf(rawTradeoffs)),
      rationale:
        tradeoffHits >= 2
          ? `Surface-level and second-order tradeoffs addressed (${tradeoffHits} risk/edge-case signal(s)).`
          : `Needs deeper exploration of failure modes, cannibalization, or operational edge cases.`,
      evidenceSummary: `Risk/tradeoff cues: ${tradeoffHits}${
        prompt.track === "ai-strategy" ? ` • Latency/safety/eval depth: ${aiHits}` : ""
      }.`,
      nextStepTip:
        prompt.track === "ai-strategy"
          ? "Name p95 latency budget, hallucination/negation failure mode, golden eval gate, and human fallback."
          : "End every proposal with 1 explicit sacrifice you accept, 1 adversarial edge case, and your rollback trigger.",
    },
  };

  pillars = applyHardCaps(pillars, caps);

  const avg =
    (pillars.problemFraming.score +
      pillars.structuredExecution.score +
      pillars.metricRigor.score +
      pillars.tradeoffDepth.score) /
    4;
  const overallScore = roundTenth(avg);
  const verdict = scoreToBand(overallScore);

  // Verbatim quote highlights strictly drawn from candidate turns
  const quoteHighlights: QuoteHighlight[] = [];
  for (const turn of candidateTurns) {
    if (quoteHighlights.length >= 6) break;
    const text = turn.content.trim();
    if (!text) continue;
    const snippet = extractVerbatimSnippet(text, 130);

    if (isGibberishOrOffTopic(text) || countWords(text) < 12) {
      quoteHighlights.push({
        id: generateId("qh"),
        quote: snippet,
        stage: turn.stage,
        sentiment: "gap",
        pillar: "structuredExecution",
        annotation: "Too brief or unstructured—expand with concrete reasoning and scope.",
      });
    } else if (METRIC_SIGNAL_REGEX.test(text) && GUARDRAIL_SIGNAL_REGEX.test(text)) {
      quoteHighlights.push({
        id: generateId("qh"),
        quote: snippet,
        stage: turn.stage,
        sentiment: "strength",
        pillar: "metricRigor",
        annotation: "Strong pairing of measurable metric definition with downside guardrail.",
      });
    } else if (turn.stage === 1 && SEGMENT_SIGNAL_REGEX.test(text)) {
      quoteHighlights.push({
        id: generateId("qh"),
        quote: snippet,
        stage: turn.stage,
        sentiment: "strength",
        pillar: "problemFraming",
        annotation: "Clear audience slicing sets up focused pain-point discovery.",
      });
    } else if (turn.stage === 3 && TRADEOFF_SIGNAL_REGEX.test(text)) {
      quoteHighlights.push({
        id: generateId("qh"),
        quote: snippet,
        stage: turn.stage,
        sentiment: "strength",
        pillar: "tradeoffDepth",
        annotation: "Good instinct calling out constraints, risks, or scope cuts.",
      });
    } else if (!METRIC_SIGNAL_REGEX.test(text) && turn.stage >= 3) {
      quoteHighlights.push({
        id: generateId("qh"),
        quote: snippet,
        stage: turn.stage,
        sentiment: "gap",
        pillar: "metricRigor",
        annotation: "Late-stage response missed an explicit quantifiable metric or guardrail.",
      });
    } else if (turn.stage === 0 && text.includes("?")) {
      quoteHighlights.push({
        id: generateId("qh"),
        quote: snippet,
        stage: turn.stage,
        sentiment: "strength",
        pillar: "problemFraming",
        annotation: "Opened by scoping constraints before jumping into solutions.",
      });
    } else {
      quoteHighlights.push({
        id: generateId("qh"),
        quote: snippet,
        stage: turn.stage,
        sentiment: "gap",
        pillar: turn.stage === 1 ? "problemFraming" : "tradeoffDepth",
        annotation: "Add concrete numbers, named segments, or a failure-mode tradeoff to raise signal.",
      });
    }
  }

  const executiveSummary =
    overallScore >= 4.2
      ? `Strong Hire calibration (${overallScore.toFixed(1)}/5.0): crisp staging, concrete prioritization, and balanced metrics with guardrails.`
      : overallScore >= 3.4
      ? `Hire-level foundation (${overallScore.toFixed(1)}/5.0): solid structure across core stages; sharpening your lowest pillar moves you into Strong Hire territory.`
      : overallScore >= 2.5
      ? `Leaning No Hire (${overallScore.toFixed(1)}/5.0): ideas are directionally reasonable, but missing metric precision, segmentation, or tradeoffs capped the rubric.`
      : `No Hire (${overallScore.toFixed(1)}/5.0): responses lacked structured scoping, user segmentation, and measurable metrics—anti-sycophancy rubric caps were enforced.`;

  const hiddenContextReveal =
    prompt.hiddenContext.clues.length > 0 || prompt.hiddenContext.trueRootCause
      ? {
          summary: prompt.hiddenContext.summary,
          trueRootCause: prompt.hiddenContext.trueRootCause,
          cluesUnlocked: prompt.hiddenContext.clues.map((c) => ({
            id: c.id,
            topic: c.topic,
            clueText: c.clueText,
            unlocked: session.unlockedClueIds.includes(c.id),
          })),
        }
      : undefined;

  return {
    sessionId: session.id,
    promptId: prompt.id,
    generatedAt: new Date().toISOString(),
    latencyMs,
    engine: "calibrated-local",
    temperature: 0,
    overallScore,
    verdict,
    executiveSummary,
    calibrationNotes:
      notes.length > 0
        ? notes
        : ["Evaluated against anchored 2.0 Weak vs. 4.5 Strong Hire examples at temperature = 0."],
    pillars,
    quoteHighlights,
    stageComparisons: buildStageComparisons(session, prompt),
    recommendedDrill: buildRecommendedDrill(pillars, prompt, allPrompts),
    hiddenContextReveal,
    personaAudit: buildPersonaAudit(session),
  };
}
