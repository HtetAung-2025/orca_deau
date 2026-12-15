import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({ error: "GEMINI_API_KEYが設定されていません。" }, { status: 500 });

  const { lyrics } = await req.json().catch(() => ({}));
  if (!lyrics || typeof lyrics !== "string") {
    return NextResponse.json({ error: "歌詞がありません。" }, { status: 400 });
  }

  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "lyria-3.5", input: `Create a Japanese rap song with energetic Japanese vocals and a modern hip-hop beat. Keep the song around 30 seconds. Use these original lyrics as inspiration:\n\n${lyrics.slice(0, 5000)}`, store: false }),
  });

  const data = await response.json().catch(() => ({}));
  const audio = data?.output_audio;
  if (!response.ok || !audio?.data) {
    const message = data?.error?.message ?? "Lyriaで音声を生成できませんでした。";
    const limited = response.status === 429 || /rate limit|quota|free tier/i.test(message);
    return NextResponse.json({ error: limited ? "Gemini無料枠のLyriaが現在利用できません。しばらく待つか、Google AI Studioで課金設定を有効にしてください。" : message }, { status: limited ? 429 : 502 });
  }
  const mime = audio.mime_type ?? audio.mimeType ?? "audio/wav";
  return NextResponse.json({ audioUrl: `data:${mime};base64,${audio.data}` });
}
