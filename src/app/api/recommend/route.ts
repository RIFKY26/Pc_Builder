import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "AI belum aktif. Tambahkan GROQ_API_KEY di Environment Variables Vercel." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const model = (process.env.GROQ_MODEL || "llama-3.3-70b-versatile").trim();

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content:
              "Kamu adalah ahli rakit PC. Beri analisis singkat (maksimal 180 kata) berbahasa Indonesia yang mudah dibaca. Jelaskan kekuatan, kecocokan kebutuhan, dan saran yang relevan.",
          },
          {
            role: "user",
            content: `Data rakitan PC pengguna: ${JSON.stringify(body)}`,
          },
        ],
        temperature: 0.65,
        max_tokens: 1200,
      }),
      signal: AbortSignal.timeout(15000),
    });

    const data = await response.json();

    if (!response.ok) {
      const detail = data?.error?.message || JSON.stringify(data);
      console.error("GROQ API ERROR:", response.status, detail);
      return NextResponse.json(
        { error: `Gagal memanggil Groq (${response.status}): ${detail}` },
        { status: 502 }
      );
    }

    const insight = data?.choices?.[0]?.message?.content?.trim();
    if (!insight) throw new Error("Empty response");

    return NextResponse.json({ insight });
  } catch (err) {
    console.error("RECOMMEND ROUTE ERROR:", err);
    return NextResponse.json(
      { error: "Analisis AI gagal dimuat. Coba lagi nanti; kalkulasi dan kompatibilitas tetap tersedia." },
      { status: 502 }
    );
  }
}
