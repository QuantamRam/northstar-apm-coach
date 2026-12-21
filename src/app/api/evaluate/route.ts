import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAllServerPrompts, getServerPromptById } from "@/data/prompts-server";
import { getServerSession, saveServerSession } from "@/lib/server-store";
import { generateAgentBScorecard } from "@/lib/ai/provider";
import type { InterviewSession } from "@/lib/types";

const evaluateSchema = z.object({
  sessionId: z.string().min(1),
  remainingSeconds: z.number().int().min(0).max(3600).optional(),
  consistencyCheck: z.boolean().optional(),
  sessionSnapshot: z.custom<InterviewSession>().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = evaluateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid evaluate payload", details: parsed.error.flatten() },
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

    const allPrompts = getAllServerPrompts();

    if (parsed.data.consistencyCheck) {
      const runs = await Promise.all(
        Array.from({ length: 5 }, () =>
          generateAgentBScorecard({ session, prompt, allPrompts })
        )
      );
      const scores = runs.map((r) => r.overallScore);
      const min = Math.min(...scores);
      const max = Math.max(...scores);
      const variance = Number((max - min).toFixed(2));
      return NextResponse.json({
        runs: scores,
        min,
        max,
        spread: variance,
        passedBar: variance < 0.3,
        engine: runs[0].engine,
        temperature: 0,
      });
    }

    const scorecard = await generateAgentBScorecard({
      session,
      prompt,
      allPrompts,
    });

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
    return NextResponse.json({ session: completedSession, scorecard });
  } catch {
    return NextResponse.json(
      { error: "Failed to evaluate session" },
      { status: 500 }
    );
  }
}
