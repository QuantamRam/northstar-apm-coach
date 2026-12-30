import { InterviewRoomClient } from "@/components/InterviewRoomClient";

export function generateStaticParams() {
  return [{ sessionId: "room" }];
}

export default async function InterviewPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;

  return (
    <InterviewRoomClient
      sessionId={sessionId}
      initialSession={null}
      prompt={null}
    />
  );
}
