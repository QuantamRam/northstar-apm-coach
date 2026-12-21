import {
  INTERVIEW_STAGES,
  type InterviewStageIndex,
  type InterviewTurn,
  type ServerPrompt,
} from "@/lib/types";
import { clampWordsWithQuestion, countWords, isGibberishOrOffTopic } from "@/lib/utils";
import {
  AI_PM_SIGNAL_REGEX,
  GUARDRAIL_SIGNAL_REGEX,
  METRIC_SIGNAL_REGEX,
  SEGMENT_SIGNAL_REGEX,
  STRUCTURE_SIGNAL_REGEX,
  TRADEOFF_SIGNAL_REGEX,
} from "./rubric";

export interface LocalInterviewerResult {
  reply: string;
  nextStage: InterviewStageIndex;
  stageAdvanced: boolean;
  probeType: string;
  unlockedClue?: { id: string; topic: string; clueText: string };
  guardrailTriggered: "too-short" | "off-topic" | "anti-ramble" | null;
}

export function generateOpeningPrompt(
  prompt: ServerPrompt,
  mode: "full" | "drill",
  drillStage?: InterviewStageIndex
): string {
  const stageIdx = mode === "drill" && drillStage !== undefined ? drillStage : 0;
  const stage = INTERVIEW_STAGES[stageIdx];

  if (mode === "drill") {
    return clampWordsWithQuestion(
      `Focused ${stage.label} drill. "${prompt.title}" — ${prompt.promptStatement.slice(0, 145)} Keep it tight and structured. What is your ${stage.shortLabel.toLowerCase()} response?`,
      stage.sampleQuestion
    );
  }

  if (prompt.track === "rca") {
    return clampWordsWithQuestion(
      `Let's dive in. ${prompt.promptStatement} I hold the underlying diagnostic logs and will share clues only for targeted questions. What do you want to verify first?`,
      "What do you want to verify first?"
    );
  }

  return clampWordsWithQuestion(
    `Here's your prompt: ${prompt.promptStatement} We'll move through 5 stages starting with clarifying scope. What constraints or success criteria do you want to confirm before jumping in?`,
    "What constraints do you want to clarify first?"
  );
}

function findMatchingClue(
  prompt: ServerPrompt,
  candidateMessage: string,
  unlockedClueIds: string[]
) {
  const lower = candidateMessage.toLowerCase();
  const candidates = prompt.hiddenContext.clues.filter(
    (c) => !unlockedClueIds.includes(c.id)
  );
  let best: { clue: (typeof candidates)[number]; hits: number } | null = null;
  for (const clue of candidates) {
    let hits = 0;
    for (const kw of clue.triggerKeywords) {
      if (lower.includes(kw.toLowerCase())) hits += 1;
    }
    if (hits > 0 && (!best || hits > best.hits)) {
      best = { clue, hits };
    }
  }
  return best?.clue;
}

function hasVagueMetricClaim(text: string): string | null {
  const lower = text.toLowerCase();
  const vaguePhrases = [
    { phrase: "improve engagement", label: "improve engagement" },
    { phrase: "increase engagement", label: "increase engagement" },
    { phrase: "boost engagement", label: "boost engagement" },
    { phrase: "more engagement", label: "more engagement" },
    { phrase: "improve retention", label: "improve retention" },
    { phrase: "increase growth", label: "increase growth" },
    { phrase: "better experience", label: "better experience" },
    { phrase: "make it better", label: "make it better" },
    { phrase: "users will love", label: "users will love it" },
    { phrase: "more revenue", label: "more revenue" },
    { phrase: "add ai", label: "add AI" },
    { phrase: "use ai", label: "use AI" },
  ];
  for (const item of vaguePhrases) {
    if (lower.includes(item.phrase) && !METRIC_SIGNAL_REGEX.test(lower)) {
      return item.label;
    }
  }
  return null;
}

export function runLocalInterviewerTurn(params: {
  prompt: ServerPrompt;
  currentStage: InterviewStageIndex;
  candidateMessage: string;
  history: InterviewTurn[];
  unlockedClueIds: string[];
  mode: "full" | "drill";
}): LocalInterviewerResult {
  const { prompt, currentStage, candidateMessage, history, unlockedClueIds, mode } = params;
  const stageDef = INTERVIEW_STAGES[currentStage];
  const wordCount = countWords(candidateMessage);
  const lower = candidateMessage.toLowerCase();

  const candidateTurnsInStage = history.filter(
    (t) => t.role === "candidate" && t.stage === currentStage
  ).length;

  // 1. Gibberish / Off-topic / Too-short guardrail (NFR: < 15 words during solution/later stages)
  if (isGibberishOrOffTopic(candidateMessage)) {
    return {
      reply: clampWordsWithQuestion(
        `Let's pause—that looks off-topic or incomplete for Stage ${currentStage + 1} (${stageDef.label}). Take a breath and share a structured response tied to the prompt. ${stageDef.sampleQuestion}`,
        stageDef.sampleQuestion
      ),
      nextStage: currentStage,
      stageAdvanced: false,
      probeType: "Guardrail: Off-Topic / Empty",
      guardrailTriggered: "off-topic",
    };
  }

  if (currentStage >= 1 && wordCount < 15) {
    return {
      reply: clampWordsWithQuestion(
        `Hold on—${wordCount} words is too thin to evaluate ${stageDef.label}. Break down your reasoning with concrete specifics (at least a couple of sentences). ${stageDef.sampleQuestion}`,
        stageDef.sampleQuestion
      ),
      nextStage: currentStage,
      stageAdvanced: false,
      probeType: "Guardrail: Needs Structure (<15w)",
      guardrailTriggered: "too-short",
    };
  }

  // 2. Check hidden RCA / interviewer context clues first!
  const matchedClue = findMatchingClue(prompt, candidateMessage, unlockedClueIds);
  if (matchedClue) {
    const shouldAdvanceOnClue =
      mode !== "drill" &&
      currentStage < 4 &&
      (prompt.track === "rca"
        ? candidateTurnsInStage >= 1 || currentStage === 0
        : wordCount >= 14);
    const nextStageCandidate: InterviewStageIndex = shouldAdvanceOnClue
      ? ((currentStage + 1) as InterviewStageIndex)
      : currentStage;

    const stageChanged = nextStageCandidate !== currentStage;
    const followUp =
      prompt.track === "rca"
        ? stageChanged
          ? `What hypothesis does this point to next?`
          : `Given that signal, which dimension or failure step will you isolate next?`
        : INTERVIEW_STAGES[nextStageCandidate].sampleQuestion;

    return {
      reply: clampWordsWithQuestion(
        `${matchedClue.clueText} ${followUp}`,
        followUp
      ),
      nextStage: nextStageCandidate,
      stageAdvanced: stageChanged,
      probeType: `Clue Unlocked: ${matchedClue.topic}`,
      unlockedClue: {
        id: matchedClue.id,
        topic: matchedClue.topic,
        clueText: matchedClue.clueText,
      },
      guardrailTriggered: wordCount > 220 ? "anti-ramble" : null,
    };
  }

  // 3. Anti-ramble pushback if essay > 220 words
  const isRambling = wordCount > 220;
  const ramblePrefix = isRambling
    ? "Quick time check—tighten that to crisp bullet points so we stay on pace. "
    : "";

  // 4. Vague claim detection (e.g. "improve engagement" without metric/guardrail)
  const vagueHit = hasVagueMetricClaim(candidateMessage);
  if (vagueHit) {
    const q = `You mentioned "${vagueHit}"—which exact metric and guardrail would you track?`;
    return {
      reply: clampWordsWithQuestion(`${ramblePrefix}${q} Be specific on numerator, timeframe, and downside risk.`, q),
      nextStage: currentStage,
      stageAdvanced: false,
      probeType: "Probing: Vague Metric Claim",
      guardrailTriggered: isRambling ? "anti-ramble" : null,
    };
  }

  // 5. AI PM specific probing if on ai-strategy track & missing latency/evals/failure modes
  if (
    prompt.track === "ai-strategy" &&
    currentStage >= 2 &&
    candidateTurnsInStage === 0 &&
    !AI_PM_SIGNAL_REGEX.test(lower)
  ) {
    const q =
      "What latency target, offline eval metric, and hallucination failure mode would gate this launch?";
    return {
      reply: clampWordsWithQuestion(
        `${ramblePrefix}That covers the surface UX, not the AI system risk. ${q}`,
        q
      ),
      nextStage: currentStage,
      stageAdvanced: false,
      probeType: "Probing: AI Evals & Latency",
      guardrailTriggered: isRambling ? "anti-ramble" : null,
    };
  }

  // 6. Stage-specific targeted pushback & progression
  if (currentStage === 0) {
    const askedQuestion = candidateMessage.includes("?") || /\b(what|which|who|when|where|how|is|are|do|does|did|can|should)\b/i.test(lower);
    if (!askedQuestion && candidateTurnsInStage === 0) {
      const q =
        prompt.track === "rca"
          ? "Which baseline metric, timeframe, or platform slice will you check first?"
          : "What constraints, target geography, or business goal should we confirm before segmenting users?";
      return {
        reply: clampWordsWithQuestion(
          `${ramblePrefix}Wait—you didn't ask clarifying questions before framing. ${q}`,
          q
        ),
        nextStage: 0,
        stageAdvanced: false,
        probeType: "Probing: Clarifying Scope",
        guardrailTriggered: isRambling ? "anti-ramble" : null,
      };
    }

    if (mode === "drill") {
      const q = "Tighten that further—what single assumption could break your entire framing if wrong?";
      return {
        reply: clampWordsWithQuestion(`${ramblePrefix}Solid scope check. ${q}`, q),
        nextStage: 0,
        stageAdvanced: false,
        probeType: "Drill: Stress-Testing Scope",
        guardrailTriggered: isRambling ? "anti-ramble" : null,
      };
    }

    const constraintHint =
      prompt.track === "rca"
        ? "Logging looks intact and this is a sudden step-change. "
        : `Constraint noted: ${prompt.hiddenContext.keyConstraints[0]} `;
    const q =
      prompt.track === "rca"
        ? "Moving to segmentation: which platform, cohort, or funnel slice would you cut first?"
        : "Moving to Stage 2: which distinct user segments exist here, and which one do you prioritize first?";
    return {
      reply: clampWordsWithQuestion(`${ramblePrefix}${constraintHint}${q}`, q),
      nextStage: 1,
      stageAdvanced: true,
      probeType: "Advance → User Segmentation",
      guardrailTriggered: isRambling ? "anti-ramble" : null,
    };
  }

  if (currentStage === 1) {
    const hasSegments = SEGMENT_SIGNAL_REGEX.test(lower) || STRUCTURE_SIGNAL_REGEX.test(lower);
    if (!hasSegments && candidateTurnsInStage === 0) {
      const q = "Name 2–3 distinct user segments and defend which single segment gives the highest leverage first?";
      return {
        reply: clampWordsWithQuestion(
          `${ramblePrefix}That treats all users as one monolith. ${q}`,
          q
        ),
        nextStage: 1,
        stageAdvanced: false,
        probeType: "Probing: MECE Segmentation",
        guardrailTriggered: isRambling ? "anti-ramble" : null,
      };
    }

    if (mode === "drill") {
      const q = "Why reject your second-largest segment for v1—what cost or friction makes it lower priority?";
      return {
        reply: clampWordsWithQuestion(`${ramblePrefix}Good target pick. ${q}`, q),
        nextStage: 1,
        stageAdvanced: false,
        probeType: "Drill: Prioritization Tradeoff",
        guardrailTriggered: isRambling ? "anti-ramble" : null,
      };
    }

    const q =
      prompt.track === "rca"
        ? "Moving to Stage 3: based on what you know, what are your top 2 root-cause hypotheses to test next?"
        : "Moving to Stage 3: what is the sharpest pain point for that segment right now—not a feature idea yet?";
    return {
      reply: clampWordsWithQuestion(`${ramblePrefix}Clear target focus. ${q}`, q),
      nextStage: 2,
      stageAdvanced: true,
      probeType: "Advance → Pain Points",
      guardrailTriggered: isRambling ? "anti-ramble" : null,
    };
  }

  if (currentStage === 2) {
    if (candidateTurnsInStage === 0 && prompt.track === "rca") {
      const q = "Which exact diagnostic log, release timeline, or funnel step would falsify your #1 hypothesis?";
      return {
        reply: clampWordsWithQuestion(
          `${ramblePrefix}Those hypotheses are reasonable, but narrow them down. ${q}`,
          q
        ),
        nextStage: 2,
        stageAdvanced: false,
        probeType: "Probing: Falsifiable Evidence",
        guardrailTriggered: isRambling ? "anti-ramble" : null,
      };
    }

    if (mode === "drill") {
      const q = "What evidence would prove your chosen pain point is less urgent than the alternative?";
      return {
        reply: clampWordsWithQuestion(`${ramblePrefix}Sharp framing. ${q}`, q),
        nextStage: 2,
        stageAdvanced: false,
        probeType: "Drill: Evidence Check",
        guardrailTriggered: isRambling ? "anti-ramble" : null,
      };
    }

    const q =
      prompt.track === "rca"
        ? "Moving to Stage 4: what immediate mitigation and long-term preventive fix would you execute first?"
        : "Moving to Stage 4: propose 2–3 distinct options, pick one MVP, and state what you'd intentionally cut?";
    return {
      reply: clampWordsWithQuestion(`${ramblePrefix}Understood. ${q}`, q),
      nextStage: 3,
      stageAdvanced: true,
      probeType: "Advance → Solutions",
      guardrailTriggered: isRambling ? "anti-ramble" : null,
    };
  }

  if (currentStage === 3) {
    const hasPrioritization = STRUCTURE_SIGNAL_REGEX.test(lower) || TRADEOFF_SIGNAL_REGEX.test(lower);
    if (!hasPrioritization && candidateTurnsInStage === 0) {
      const q = "Why does this MVP beat a simpler alternative—and what are you explicitly cutting from v1?";
      return {
        reply: clampWordsWithQuestion(
          `${ramblePrefix}You pitched a solution without weighing effort or scope cuts. ${q}`,
          q
        ),
        nextStage: 3,
        stageAdvanced: false,
        probeType: "Probing: Prioritization Rigor",
        guardrailTriggered: isRambling ? "anti-ramble" : null,
      };
    }

    if (mode === "drill") {
      const q = "If engineering cuts your sprint budget in half, which single piece ships and what gets cut?";
      return {
        reply: clampWordsWithQuestion(`${ramblePrefix}Good direction. ${q}`, q),
        nextStage: 3,
        stageAdvanced: false,
        probeType: "Drill: Scope Compression",
        guardrailTriggered: isRambling ? "anti-ramble" : null,
      };
    }

    const q =
      prompt.track === "ai-strategy"
        ? "Final stage: name your North Star, online/offline eval guardrail, and the #1 failure mode you'd monitor?"
        : "Final stage: define one North Star metric, two guardrails, and the biggest launch tradeoff or edge case?";
    return {
      reply: clampWordsWithQuestion(`${ramblePrefix}Got your MVP. ${q}`, q),
      nextStage: 4,
      stageAdvanced: true,
      probeType: "Advance → Metrics & Tradeoffs",
      guardrailTriggered: isRambling ? "anti-ramble" : null,
    };
  }

  // Stage 4 (Metrics & Tradeoffs)
  const hasMetrics = METRIC_SIGNAL_REGEX.test(lower);
  const hasGuardrail = GUARDRAIL_SIGNAL_REGEX.test(lower);
  if ((!hasMetrics || !hasGuardrail) && candidateTurnsInStage === 0) {
    const q = !hasMetrics
      ? "Which exact quantifiable North Star metric—numerator, denominator, and window—proves this worked?"
      : "What single guardrail or counter-metric tells you if your North Star causes hidden harm?";
    return {
      reply: clampWordsWithQuestion(`${ramblePrefix}Not sharp enough yet. ${q}`, q),
      nextStage: 4,
      stageAdvanced: false,
      probeType: !hasMetrics ? "Probing: Exact North Star" : "Probing: Guardrail Missing",
      guardrailTriggered: isRambling ? "anti-ramble" : null,
    };
  }

  if (candidateTurnsInStage === 0 && !TRADEOFF_SIGNAL_REGEX.test(lower)) {
    const q = "What concrete edge case or adversarial way could this launch fail after Day 1?";
    return {
      reply: clampWordsWithQuestion(`${ramblePrefix}Your metrics are clear. ${q}`, q),
      nextStage: 4,
      stageAdvanced: false,
      probeType: "Probing: Edge Cases",
      guardrailTriggered: isRambling ? "anti-ramble" : null,
    };
  }

  return {
    reply: clampWordsWithQuestion(
      `${ramblePrefix}Thanks—we covered all five stages and I have enough transcript signal to calibrate your scorecard. Any final 15-second tradeoff before you hit End & Grade?`,
      "Ready to wrap, or is there one final tradeoff to add?"
    ),
    nextStage: 4,
    stageAdvanced: false,
    probeType: "Wrap Ready — Hit End & Grade",
    guardrailTriggered: isRambling ? "anti-ramble" : null,
  };
}
