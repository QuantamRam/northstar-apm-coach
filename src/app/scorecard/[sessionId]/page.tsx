import { ScorecardClient } from "@/components/ScorecardClient";

export function generateStaticParams() {
  return [{ sessionId: "report" }];
}

export default async function ScorecardPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;

  return <ScorecardClient sessionId={sessionId} initialSession={null} />;
}
