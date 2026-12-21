import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerPromptById } from "@/data/prompts-server";
import { listServerSessions, saveServerSession } from "@/lib/server-store";
import { generateOpeningPrompt } from "@/lib/ai/local-interviewer";
import { detectConfiguredEngine } from "@/lib/ai/provider";
import { countWords, generateId } from "@/lib/utils";
import type { InterviewSession, InterviewStageIndex } from "@/lib/types";

const createSessionSchema = z.object({
  promptId: z.string().min(1),
  mode: z.enum(["full", "drill"]).default("full"),
  drillStage: z.number().int().min(0).max(4).optional(),
  candidateName: z.string().max(80).optional(),
});

export async function GET() {
  const sessions = await listServerSessions();
  return NextResponse.json({ sessions });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createSessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid session parameters", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const prompt = getServerPromptById(parsed.data.promptId);
    if (!prompt) {
      return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
    }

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
    return NextResponse.json({ session }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create session" },
      { status: 500 }
    );
  }
}
