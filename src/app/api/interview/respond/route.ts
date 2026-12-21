import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerPromptById } from "@/data/prompts-server";
import { getServerSession, saveServerSession } from "@/lib/server-store";
import { generateAgentAResponse } from "@/lib/ai/provider";
import { countWords, generateId } from "@/lib/utils";
import type { InterviewSession, InterviewStageIndex, InterviewTurn } from "@/lib/types";

const respondSchema = z.object({
  sessionId: z.string().min(1),
  message: z.string().min(1).max(6000),
  inputMode: z.enum(["text", "voice"]).default("text"),
  remainingSeconds: z.number().int().min(0).max(3600).optional(),
  sessionSnapshot: z.custom<InterviewSession>().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = respondSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid message payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    let session = await getServerSession(parsed.data.sessionId);
    if (!session && parsed.data.sessionSnapshot?.id === parsed.data.sessionId) {
      session = parsed.data.sessionSnapshot;
    }
    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    const prompt = getServerPromptById(session.promptId);
    if (!prompt) {
      return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
    }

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

    // Only append substantive candidate turns + interviewer reply; still keep guardrail warning in transcript for transparency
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

    return NextResponse.json({
      session: updatedSession,
      candidateTurn,
      interviewerTurn,
      clueUnlocked: agentResult.unlockedClue ?? null,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate interviewer response" },
      { status: 500 }
    );
  }
}
