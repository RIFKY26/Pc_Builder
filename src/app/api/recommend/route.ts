import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "AI belum aktif. Tambahkan GEMINI_API_KEY di Environment Variables Vercel." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const model = (process.env.GEMINI_MODEL || "gemini-2.5-flash").trim();

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Beri analisis singkat (maksimal 180 kata), berbahasa Indonesia dan mudah dibaca, untuk rakitan PC ini. Jelaskan kekuatan, kecocokan kebutuhan, dan saran yang relevan. Data pengguna: ${JSON.stringify(body)}`,
                },
              ],
            },
          ],
          generationConfig: { temperature: 0.65, maxOutputTokens: 400 },
        }),
        signal: AbortSignal.timeout(15000),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const detail = data?.error?.message || JSON.stringify(data);
      console.error("GEMINI API ERROR:", response.status, detail);
      return NextResponse.json(
        {
          error: `Gagal memanggil Gemini (${response.status}): ${detail}`,
        },
        { status: 502 }
      );
    }

    const insight = data?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || "")
      .join("\n")
      .trim();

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
