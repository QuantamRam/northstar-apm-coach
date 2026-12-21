import { NextRequest, NextResponse } from "next/server";
import { getAllPublicPrompts } from "@/data/prompts-server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const track = searchParams.get("track");
  const companyStyle = searchParams.get("companyStyle");
  const difficulty = searchParams.get("difficulty");
  const q = searchParams.get("q")?.trim().toLowerCase();

  let prompts = getAllPublicPrompts();

  if (track && track !== "all") {
    prompts = prompts.filter((p) => p.track === track);
  }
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

  return NextResponse.json({ prompts, total: prompts.length });
}
