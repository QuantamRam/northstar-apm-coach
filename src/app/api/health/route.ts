import { NextResponse } from "next/server";
import { detectConfiguredEngine } from "@/lib/ai/provider";
import { getAllPublicPrompts, getPromptCountsByTrack } from "@/data/prompts-server";

export async function GET() {
  const engine = detectConfiguredEngine();
  return NextResponse.json({
    status: "ok",
    service: "northstar-apm-coach",
    engine,
    whisperConfigured: Boolean(process.env.OPENAI_API_KEY),
    promptCount: getAllPublicPrompts().length,
    tracks: getPromptCountsByTrack(),
    timestamp: new Date().toISOString(),
  });
}
