import { getServerSession } from "@/lib/server-store";
import { getServerPromptById, toPublicPrompt } from "@/data/prompts-server";
import { InterviewRoomClient } from "@/components/InterviewRoomClient";

export const dynamic = "force-dynamic";

export default async function InterviewPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const session = (await getServerSession(sessionId)) ?? null;
  const prompt = session ? getServerPromptById(session.promptId) : undefined;

  return (
    <InterviewRoomClient
      sessionId={sessionId}
      initialSession={session}
      prompt={prompt ? toPublicPrompt(prompt) : null}
    />
  );
}
