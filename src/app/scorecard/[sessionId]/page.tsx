import { getServerSession } from "@/lib/server-store";
import { ScorecardClient } from "@/components/ScorecardClient";

export const dynamic = "force-dynamic";

export default async function ScorecardPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const session = (await getServerSession(sessionId)) ?? null;

  return <ScorecardClient sessionId={sessionId} initialSession={session} />;
}
