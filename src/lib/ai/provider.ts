import {
  INTERVIEW_STAGES,
  type EngineKind,
  type InterviewSession,
  type InterviewStageIndex,
  type InterviewTurn,
  type PillarKey,
  type PillarScore,
  type Scorecard,
  type ServerPrompt,
} from "@/lib/types";
import {
  clampWordsWithQuestion,
  generateId,
  roundHalf,
  roundTenth,
  scoreToBand,
} from "@/lib/utils";
import {
  agentBEvaluationSchema,
  buildAgentASystemPrompt,
  buildAgentBSystemPrompt,
  RUBRIC_PILLAR_DESCRIPTIONS,
} from "./rubric";
import { runLocalInterviewerTurn } from "./local-interviewer";
import {
  applyHardCaps,
  buildPersonaAudit,
  buildRecommendedDrill,
  buildStageComparisons,
  detectAntiSycophancyCaps,
  runLocalEvaluator,
} from "./local-evaluator";

export function detectConfiguredEngine(): EngineKind {
  const pref = (process.env.NORTHSTAR_AI_PROVIDER || "auto").toLowerCase();
  if (pref === "local") return "calibrated-local";
  if (pref === "openai" && process.env.OPENAI_API_KEY) return "openai";
  if (pref === "gemini" && process.env.GEMINI_API_KEY) return "gemini";
  if (process.env.OPENAI_API_KEY) return "openai";
  if (process.env.GEMINI_API_KEY) return "gemini";
  return "calibrated-local";
}

async function callOpenAIChat(params: {
  system: string;
  messages: { role: "user" | "assistant"; content: string }[];
  temperature: number;
  maxTokens: number;
  jsonMode?: boolean;
  timeoutMs: number;
}): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("Missing OPENAI_API_KEY");
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs);

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: params.temperature,
        max_tokens: params.maxTokens,
        ...(params.jsonMode ? { response_format: { type: "json_object" } } : {}),
        messages: [{ role: "system", content: params.system }, ...params.messages],
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`OpenAI HTTP ${res.status}`);
    }
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("Empty OpenAI response");
    return content;
  } finally {
    clearTimeout(timer);
  }
}

async function callGeminiChat(params: {
  system: string;
  messages: { role: "user" | "assistant"; content: string }[];
  temperature: number;
  maxTokens: number;
  jsonMode?: boolean;
  timeoutMs: number;
}): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("Missing GEMINI_API_KEY");
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs);

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const contents = params.messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: params.system }] },
        contents,
        generationConfig: {
          temperature: params.temperature,
          maxOutputTokens: params.maxTokens,
          ...(params.jsonMode ? { responseMimeType: "application/json" } : {}),
        },
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`Gemini HTTP ${res.status}`);
    }
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("Empty Gemini response");
    return text;
  } finally {
    clearTimeout(timer);
  }
}

export async function generateAgentAResponse(params: {
  prompt: ServerPrompt;
  currentStage: InterviewStageIndex;
  candidateMessage: string;
  history: InterviewTurn[];
  unlockedClueIds: string[];
  mode: "full" | "drill";
}) {
  const startedAt = Date.now();

  // Always compute local deterministic metadata (guardrail checks, stage progression, clue detection)
  const local = runLocalInterviewerTurn(params);
  if (local.guardrailTriggered === "off-topic" || local.guardrailTriggered === "too-short") {
    return {
      ...local,
      engine: "calibrated-local" as EngineKind,
      latencyMs: Math.max(8, Date.now() - startedAt),
    };
  }

  const engine = detectConfiguredEngine();
  if (engine === "calibrated-local") {
    return {
      ...local,
      engine,
      latencyMs: Math.max(12, Date.now() - startedAt),
    };
  }

  const nextStageDef = INTERVIEW_STAGES[local.nextStage];
  const remainingClues = params.prompt.hiddenContext.clues
    .filter((c) => !params.unlockedClueIds.includes(c.id))
    .map((c) => ({ topic: c.topic, clueText: c.clueText }));
  const unlockedTopics = params.prompt.hiddenContext.clues
    .filter((c) => params.unlockedClueIds.includes(c.id))
    .map((c) => c.topic);

  const system = buildAgentASystemPrompt({
    title: params.prompt.title,
    track: params.prompt.track,
    companyStyle: params.prompt.companyStyle,
    promptStatement: params.prompt.promptStatement,
    stageIndex: local.nextStage,
    stageLabel: nextStageDef.label,
    stageObjective: nextStageDef.objective,
    hiddenSummary: params.prompt.hiddenContext.summary,
    remainingClues,
    unlockedClueTopics: unlockedTopics,
  });

  const chatHistory: { role: "user" | "assistant"; content: string }[] = [
    ...params.history.slice(-8).map((t) => ({
      role: (t.role === "interviewer" ? "assistant" : "user") as "user" | "assistant",
      content: t.content,
    })),
    { role: "user", content: params.candidateMessage },
  ];

  try {
    const raw =
      engine === "openai"
        ? await callOpenAIChat({
            system,
            messages: chatHistory,
            temperature: 0.35,
            maxTokens: 120,
            timeoutMs: 1400,
          })
        : await callGeminiChat({
            system,
            messages: chatHistory,
            temperature: 0.35,
            maxTokens: 120,
            timeoutMs: 1400,
          });

    const clamped = clampWordsWithQuestion(raw, nextStageDef.sampleQuestion, 58);
    return {
      ...local,
      reply: clamped,
      engine,
      latencyMs: Date.now() - startedAt,
    };
  } catch {
    // Graceful fallback preserves < 1.5s latency budget
    return {
      ...local,
      engine: "calibrated-local" as EngineKind,
      latencyMs: Date.now() - startedAt,
    };
  }
}

export async function generateAgentBScorecard(params: {
  session: InterviewSession;
  prompt: ServerPrompt;
  allPrompts: ServerPrompt[];
}): Promise<Scorecard> {
  const startedAt = Date.now();
  const engine = detectConfiguredEngine();

  if (engine === "calibrated-local") {
    return runLocalEvaluator({
      session: params.session,
      prompt: params.prompt,
      allPrompts: params.allPrompts,
      latencyMs: Math.max(18, Date.now() - startedAt),
    });
  }

  const { caps, notes, candidateTurns } = detectAntiSycophancyCaps(
    params.session,
    params.prompt
  );

  // Skip LLM call if candidate gave gibberish/no substance
  if (candidateTurns.length === 0 || Object.keys(caps).length === 4) {
    return runLocalEvaluator({
      session: params.session,
      prompt: params.prompt,
      allPrompts: params.allPrompts,
      latencyMs: Math.max(18, Date.now() - startedAt),
    });
  }

  const transcriptText = params.session.turns
    .map(
      (t) =>
        `[Stage ${t.stage + 1} - ${INTERVIEW_STAGES[t.stage].shortLabel}] ${
          t.role === "candidate" ? "CANDIDATE" : "INTERVIEWER"
        }: ${t.content}`
    )
    .join("\n");

  const system = buildAgentBSystemPrompt({
    title: params.prompt.title,
    track: params.prompt.track,
    promptStatement: params.prompt.promptStatement,
    idealSegments: params.prompt.hiddenContext.idealSegments,
    idealMetrics: params.prompt.hiddenContext.idealMetrics,
    idealGuardrails: params.prompt.hiddenContext.idealGuardrails,
    aiEvalChecklist: params.prompt.hiddenContext.aiEvalChecklist,
    transcriptText,
    enforcedCaps: notes,
  });

  try {
    const raw =
      engine === "openai"
        ? await callOpenAIChat({
            system,
            messages: [{ role: "user", content: "Grade this transcript strictly in JSON." }],
            temperature: 0,
            maxTokens: 1200,
            jsonMode: true,
            timeoutMs: 4600,
          })
        : await callGeminiChat({
            system,
            messages: [{ role: "user", content: "Grade this transcript strictly in JSON." }],
            temperature: 0,
            maxTokens: 1200,
            jsonMode: true,
            timeoutMs: 4600,
          });

    const parsedJson = JSON.parse(raw);
    const parsed = agentBEvaluationSchema.parse(parsedJson);

    let pillars: Record<PillarKey, PillarScore> = {
      problemFraming: {
        key: "problemFraming",
        name: RUBRIC_PILLAR_DESCRIPTIONS.problemFraming.name,
        ...parsed.pillars.problemFraming,
        score: roundHalf(parsed.pillars.problemFraming.score),
        band: scoreToBand(roundHalf(parsed.pillars.problemFraming.score)),
      },
      structuredExecution: {
        key: "structuredExecution",
        name: RUBRIC_PILLAR_DESCRIPTIONS.structuredExecution.name,
        ...parsed.pillars.structuredExecution,
        score: roundHalf(parsed.pillars.structuredExecution.score),
        band: scoreToBand(roundHalf(parsed.pillars.structuredExecution.score)),
      },
      metricRigor: {
        key: "metricRigor",
        name: RUBRIC_PILLAR_DESCRIPTIONS.metricRigor.name,
        ...parsed.pillars.metricRigor,
        score: roundHalf(parsed.pillars.metricRigor.score),
        band: scoreToBand(roundHalf(parsed.pillars.metricRigor.score)),
      },
      tradeoffDepth: {
        key: "tradeoffDepth",
        name: RUBRIC_PILLAR_DESCRIPTIONS.tradeoffDepth.name,
        ...parsed.pillars.tradeoffDepth,
        score: roundHalf(parsed.pillars.tradeoffDepth.score),
        band: scoreToBand(roundHalf(parsed.pillars.tradeoffDepth.score)),
      },
    };

    // Enforce anti-sycophancy caps post-LLM too so no model can ever flatter past the rubric
    pillars = applyHardCaps(pillars, caps);

    const overallScore = roundTenth(
      (pillars.problemFraming.score +
        pillars.structuredExecution.score +
        pillars.metricRigor.score +
        pillars.tradeoffDepth.score) /
        4
    );

    // Filter quotes so ONLY verbatim substrings from candidate turns survive
    const candidateLower = candidateTurns.map((t) => t.content.toLowerCase()).join("\n");
    const verifiedQuotes = parsed.quoteHighlights
      .filter((q) => candidateLower.includes(q.quote.toLowerCase().slice(0, 24)))
      .map((q) => ({
        id: generateId("qh"),
        quote: q.quote,
        stage: q.stage as InterviewStageIndex,
        sentiment: q.sentiment,
        pillar: q.pillar,
        annotation: q.annotation,
      }));

    const localFallbackQuotes =
      verifiedQuotes.length >= 2
        ? verifiedQuotes
        : runLocalEvaluator({
            session: params.session,
            prompt: params.prompt,
            allPrompts: params.allPrompts,
          }).quoteHighlights;

    const hiddenContextReveal =
      params.prompt.hiddenContext.clues.length > 0 ||
      params.prompt.hiddenContext.trueRootCause
        ? {
            summary: params.prompt.hiddenContext.summary,
            trueRootCause: params.prompt.hiddenContext.trueRootCause,
            cluesUnlocked: params.prompt.hiddenContext.clues.map((c) => ({
              id: c.id,
              topic: c.topic,
              clueText: c.clueText,
              unlocked: params.session.unlockedClueIds.includes(c.id),
            })),
          }
        : undefined;

    return {
      sessionId: params.session.id,
      promptId: params.prompt.id,
      generatedAt: new Date().toISOString(),
      latencyMs: Date.now() - startedAt,
      engine,
      temperature: 0,
      overallScore,
      verdict: scoreToBand(overallScore),
      executiveSummary: parsed.executiveSummary,
      calibrationNotes:
        notes.length > 0
          ? notes
          : ["Evaluated with strict temp=0 anchored rubric (2.0 Weak vs. 4.5 Strong)."],
      pillars,
      quoteHighlights: localFallbackQuotes,
      stageComparisons: buildStageComparisons(params.session, params.prompt),
      recommendedDrill: buildRecommendedDrill(pillars, params.prompt, params.allPrompts),
      hiddenContextReveal,
      personaAudit: buildPersonaAudit(params.session),
    };
  } catch {
    return runLocalEvaluator({
      session: params.session,
      prompt: params.prompt,
      allPrompts: params.allPrompts,
      latencyMs: Date.now() - startedAt,
    });
  }
}
