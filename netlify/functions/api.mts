import type { Config } from "@netlify/functions";
import { z } from "zod";
import {
  getAllPublicPrompts,
  getAllServerPrompts,
  getPromptCountsByTrack,
  getServerPromptById,
  toPublicPrompt,
} from "../../src/data/prompts-server";
import {
  detectConfiguredEngine,
  generateAgentAResponse,
  generateAgentBScorecard,
} from "../../src/lib/ai/provider";
import { generateOpeningPrompt } from "../../src/lib/ai/local-interviewer";
import {
  deleteServerSession,
  getServerSession,
  listServerSessions,
  saveServerSession,
} from "../../src/lib/server-store";
import { countWords, generateId } from "../../src/lib/utils";
import type { InterviewSession, InterviewStageIndex, InterviewTurn } from "../../src/lib/types";

const createSessionSchema = z.object({
  promptId: z.string().min(1),
  mode: z.enum(["full", "drill"]).default("full"),
  drillStage: z.number().int().min(0).max(4).optional(),
  candidateName: z.string().max(80).optional(),
});

const patchSessionSchema = z.object({
  remainingSeconds: z.number().int().min(0).max(3600).optional(),
  currentStage: z.number().int().min(0).max(4).optional(),
});

const respondSchema = z.object({
  sessionId: z.string().min(1),
  message: z.string().min(1).max(6000),
  inputMode: z.enum(["text", "voice"]).default("text"),
  remainingSeconds: z.number().int().min(0).max(3600).optional(),
  sessionSnapshot: z.custom<InterviewSession>().optional(),
});

const evaluateSchema = z.object({
  sessionId: z.string().min(1),
  remainingSeconds: z.number().int().min(0).max(3600).optional(),
  consistencyCheck: z.boolean().optional(),
  sessionSnapshot: z.custom<InterviewSession>().optional(),
});

function json(data: unknown, status = 200) {
  return Response.json(data, { status });
}

export default async function handler(req: Request) {
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, "");
  const method = req.method.toUpperCase();

  // GET /api/health
  if (path === "/api/health" && method === "GET") {
    return json({
      status: "ok",
      service: "northstar-apm-coach",
      runtime: "netlify-functions",
      engine: detectConfiguredEngine(),
      whisperConfigured: Boolean(process.env.OPENAI_API_KEY),
      promptCount: getAllPublicPrompts().length,
      tracks: getPromptCountsByTrack(),
      timestamp: new Date().toISOString(),
    });
  }

  // GET /api/prompts
  if (path === "/api/prompts" && method === "GET") {
    const track = url.searchParams.get("track");
    const companyStyle = url.searchParams.get("companyStyle");
    const difficulty = url.searchParams.get("difficulty");
    const q = url.searchParams.get("q")?.trim().toLowerCase();

    let prompts = getAllPublicPrompts();
    if (track && track !== "all") prompts = prompts.filter((p) => p.track === track);
    if (companyStyle && companyStyle !== "all") {
      prompts = prompts.filter((p) => p.companyStyle === companyStyle);
    }
    if (difficulty && difficulty !== "all") {
      prompts = prompts.filter((p) => p.difficulty === difficulty);
    }
    if (q) {
      prompts = prompts.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.promptStatement.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          p.companyArchetype.toLowerCase().includes(q)
      );
    }
    return json({ prompts, total: prompts.length });
  }

  // /api/sessions
  if (path === "/api/sessions") {
    if (method === "GET") {
      const sessions = await listServerSessions();
      return json({ sessions });
    }
    if (method === "POST") {
      try {
        const body = await req.json();
        const parsed = createSessionSchema.safeParse(body);
        if (!parsed.success) {
          return json({ error: "Invalid session parameters" }, 400);
        }
        const prompt = getServerPromptById(parsed.data.promptId);
        if (!prompt) return json({ error: "Prompt not found" }, 404);

        const startingStage: InterviewStageIndex =
          parsed.data.mode === "drill" && parsed.data.drillStage !== undefined
            ? (parsed.data.drillStage as InterviewStageIndex)
            : 0;

        const now = new Date().toISOString();
        const openingText = generateOpeningPrompt(
          prompt,
          parsed.data.mode,
          startingStage
        );
        const durationSeconds =
          parsed.data.mode === "drill" ? 6 * 60 : prompt.durationMinutes * 60;

        const session: InterviewSession = {
          id: generateId("ns"),
          promptId: prompt.id,
          promptTitle: prompt.title,
          track: prompt.track,
          companyStyle: prompt.companyStyle,
          difficulty: prompt.difficulty,
          mode: parsed.data.mode,
          drillStage: parsed.data.mode === "drill" ? startingStage : undefined,
          status: "active",
          createdAt: now,
          updatedAt: now,
          durationSeconds,
          remainingSeconds: durationSeconds,
          currentStage: startingStage,
          unlockedClueIds: [],
          candidateName: parsed.data.candidateName || "Candidate",
          turns: [
            {
              id: generateId("t"),
              role: "interviewer",
              content: openingText,
              stage: startingStage,
              timestamp: now,
              latencyMs: 14,
              wordCount: countWords(openingText),
              engine: detectConfiguredEngine(),
              metadata: {
                probeType:
                  parsed.data.mode === "drill"
                    ? "Drill Opening"
                    : prompt.track === "rca"
                    ? "Hidden-Clue Diagnosis"
                    : "Opening Scope Prompt",
              },
            },
          ],
        };
        await saveServerSession(session);
        return json({ session }, 201);
      } catch {
        return json({ error: "Failed to create session" }, 500);
      }
    }
  }

  // /api/sessions/:id
  if (path.startsWith("/api/sessions/")) {
    const id = decodeURIComponent(path.slice("/api/sessions/".length));
    if (!id) return json({ error: "Missing id" }, 400);

    if (method === "GET") {
      const session = await getServerSession(id);
      if (!session) return json({ error: "Session not found" }, 404);
      const prompt = getServerPromptById(session.promptId);
      return json({ session, prompt: prompt ? toPublicPrompt(prompt) : null });
    }
    if (method === "PATCH") {
      try {
        const session = await getServerSession(id);
        if (!session) return json({ error: "Session not found" }, 404);
        const body = await req.json();
        const parsed = patchSessionSchema.safeParse(body);
        if (!parsed.success) return json({ error: "Invalid update payload" }, 400);
        if (typeof parsed.data.remainingSeconds === "number") {
          session.remainingSeconds = parsed.data.remainingSeconds;
        }
        if (typeof parsed.data.currentStage === "number") {
          session.currentStage = parsed.data.currentStage as InterviewStageIndex;
        }
        session.updatedAt = new Date().toISOString();
        await saveServerSession(session);
        return json({ session });
      } catch {
        return json({ error: "Failed to update session" }, 500);
      }
    }
    if (method === "DELETE") {
      const deleted = await deleteServerSession(id);
      if (!deleted) return json({ error: "Session not found" }, 404);
      return json({ deleted: true });
    }
  }

  // POST /api/interview/respond
  if (path === "/api/interview/respond" && method === "POST") {
    try {
      const body = await req.json();
      const parsed = respondSchema.safeParse(body);
      if (!parsed.success) {
        return json({ error: "Invalid message payload" }, 400);
      }

      let session = await getServerSession(parsed.data.sessionId);
      if (!session && parsed.data.sessionSnapshot?.id === parsed.data.sessionId) {
        session = parsed.data.sessionSnapshot;
      }
      if (!session) return json({ error: "Session not found" }, 404);

      const prompt = getServerPromptById(session.promptId);
      if (!prompt) return json({ error: "Prompt not found" }, 404);

      const now = new Date().toISOString();
      const candidateTurn: InterviewTurn = {
        id: generateId("t"),
        role: "candidate",
        content: parsed.data.message.trim(),
        stage: session.currentStage,
        timestamp: now,
        inputMode: parsed.data.inputMode,
        wordCount: countWords(parsed.data.message),
      };

      const agentResult = await generateAgentAResponse({
        prompt,
        currentStage: session.currentStage,
        candidateMessage: candidateTurn.content,
        history: session.turns,
        unlockedClueIds: session.unlockedClueIds,
        mode: session.mode,
      });

      const interviewerTurn: InterviewTurn = {
        id: generateId("t"),
        role: "interviewer",
        content: agentResult.reply,
        stage: agentResult.nextStage,
        timestamp: new Date().toISOString(),
        latencyMs: agentResult.latencyMs,
        wordCount: countWords(agentResult.reply),
        engine: agentResult.engine,
        metadata: {
          probeType: agentResult.probeType,
          unlockedClueId: agentResult.unlockedClue?.id,
          unlockedClueTopic: agentResult.unlockedClue?.topic,
          guardrailTriggered: agentResult.guardrailTriggered,
          stageAdvanced: agentResult.stageAdvanced,
        },
      };

      candidateTurn.metadata = {
        guardrailTriggered: agentResult.guardrailTriggered,
      };

      const updatedClues =
        agentResult.unlockedClue &&
        !session.unlockedClueIds.includes(agentResult.unlockedClue.id)
          ? [...session.unlockedClueIds, agentResult.unlockedClue.id]
          : session.unlockedClueIds;

      const updatedSession: InterviewSession = {
        ...session,
        currentStage: agentResult.nextStage as InterviewStageIndex,
        unlockedClueIds: updatedClues,
        remainingSeconds:
          typeof parsed.data.remainingSeconds === "number"
            ? parsed.data.remainingSeconds
            : session.remainingSeconds,
        updatedAt: interviewerTurn.timestamp,
        turns: [...session.turns, candidateTurn, interviewerTurn],
      };

      await saveServerSession(updatedSession);
      return json({
        session: updatedSession,
        candidateTurn,
        interviewerTurn,
        clueUnlocked: agentResult.unlockedClue ?? null,
      });
    } catch {
      return json({ error: "Failed to generate interviewer response" }, 500);
    }
  }

  // POST /api/evaluate
  if (path === "/api/evaluate" && method === "POST") {
    try {
      const body = await req.json();
      const parsed = evaluateSchema.safeParse(body);
      if (!parsed.success) return json({ error: "Invalid evaluate payload" }, 400);

      let session = await getServerSession(parsed.data.sessionId);
      if (!session && parsed.data.sessionSnapshot?.id === parsed.data.sessionId) {
        session = parsed.data.sessionSnapshot;
      }
      if (!session) return json({ error: "Session not found" }, 404);

      const prompt = getServerPromptById(session.promptId);
      if (!prompt) return json({ error: "Prompt not found" }, 404);

      const allPrompts = getAllServerPrompts();

      if (parsed.data.consistencyCheck) {
        const runs = await Promise.all(
          Array.from({ length: 5 }, () =>
            generateAgentBScorecard({ session, prompt, allPrompts })
          )
        );
        const scores = runs.map((r) => r.overallScore);
        const spread = Number((Math.max(...scores) - Math.min(...scores)).toFixed(2));
        return json({
          runs: scores,
          min: Math.min(...scores),
          max: Math.max(...scores),
          spread,
          passedBar: spread < 0.3,
          engine: runs[0].engine,
          temperature: 0,
        });
      }

      const scorecard = await generateAgentBScorecard({ session, prompt, allPrompts });
      const completedSession: InterviewSession = {
        ...session,
        status: "completed",
        completedAt: scorecard.generatedAt,
        updatedAt: scorecard.generatedAt,
        remainingSeconds:
          typeof parsed.data.remainingSeconds === "number"
            ? parsed.data.remainingSeconds
            : session.remainingSeconds,
        scorecard,
      };
      await saveServerSession(completedSession);
      return json({ session: completedSession, scorecard });
    } catch {
      return json({ error: "Failed to evaluate session" }, 500);
    }
  }

  // POST /api/transcribe
  if (path === "/api/transcribe" && method === "POST") {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return json({
        configured: false,
        fallback: "web-speech",
        message: "Whisper key not set. Using live browser Web Speech API transcription.",
      });
    }
    try {
      const formData = await req.formData();
      const audio = formData.get("audio");
      if (!(audio instanceof Blob)) return json({ error: "Missing audio file" }, 400);

      const whisperForm = new FormData();
      whisperForm.append("file", audio, "answer.webm");
      whisperForm.append("model", "whisper-1");
      whisperForm.append("language", "en");

      const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
        body: whisperForm,
      });
      if (!res.ok) {
        return json({ configured: true, fallback: "web-speech", error: "Whisper failed" }, 502);
      }
      const data = (await res.json()) as { text?: string };
      return json({ configured: true, engine: "whisper-1", text: data.text ?? "" });
    } catch {
      return json({ configured: true, fallback: "web-speech", error: "Transcription error" }, 500);
    }
  }

  return json({ error: `Not found: ${method} ${path}` }, 404);
}

export const config: Config = {
  path: "/api/*",
};
