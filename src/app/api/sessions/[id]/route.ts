import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  deleteServerSession,
  getServerSession,
  saveServerSession,
} from "@/lib/server-store";
import { getServerPromptById, toPublicPrompt } from "@/data/prompts-server";
import type { InterviewStageIndex } from "@/lib/types";

const patchSessionSchema = z.object({
  remainingSeconds: z.number().int().min(0).max(3600).optional(),
  currentStage: z.number().int().min(0).max(4).optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = await getServerSession(id);
  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  const prompt = getServerPromptById(session.promptId);
  return NextResponse.json({
    session,
    prompt: prompt ? toPublicPrompt(prompt) : null,
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await getServerSession(id);
    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }
    const body = await req.json();
    const parsed = patchSessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
    }
    if (typeof parsed.data.remainingSeconds === "number") {
      session.remainingSeconds = parsed.data.remainingSeconds;
    }
    if (typeof parsed.data.currentStage === "number") {
      session.currentStage = parsed.data.currentStage as InterviewStageIndex;
    }
    session.updatedAt = new Date().toISOString();
    await saveServerSession(session);
    return NextResponse.json({ session });
  } catch {
    return NextResponse.json({ error: "Failed to update session" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const deleted = await deleteServerSession(id);
  if (!deleted) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
