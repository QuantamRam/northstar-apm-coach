import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        configured: false,
        fallback: "web-speech",
        message:
          "Whisper server key not configured. Using real-time browser Web Speech API transcription.",
      },
      { status: 200 }
    );
  }

  try {
    const formData = await req.formData();
    const audio = formData.get("audio");
    if (!(audio instanceof Blob)) {
      return NextResponse.json({ error: "Missing audio file" }, { status: 400 });
    }

    const whisperForm = new FormData();
    whisperForm.append("file", audio, "answer.webm");
    whisperForm.append("model", "whisper-1");
    whisperForm.append("language", "en");

    const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: whisperForm,
    });

    if (!res.ok) {
      return NextResponse.json(
        { configured: true, fallback: "web-speech", error: "Whisper transcription failed" },
        { status: 502 }
      );
    }

    const data = (await res.json()) as { text?: string };
    return NextResponse.json({
      configured: true,
      engine: "whisper-1",
      text: data.text ?? "",
    });
  } catch {
    return NextResponse.json(
      { configured: true, fallback: "web-speech", error: "Transcription error" },
      { status: 500 }
    );
  }
}
