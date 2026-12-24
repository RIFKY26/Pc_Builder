import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "AI belum aktif. Tambahkan GEMINI_API_KEY di Environment Variables Vercel. Builder dan pengecekan kompatibilitas tetap berfungsi tanpa AI." }, { status: 503 });
  try {
    const body = await request.json();
    const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: `Beri analisis singkat (maksimal 180 kata), berbahasa Indonesia dan mudah dibaca, untuk rakitan PC ini. Jelaskan kekuatan, kecocokan kebutuhan, dan saran yang relevan. Data pengguna: ${JSON.stringify(body)}` }] }], generationConfig: { temperature: 0.65, maxOutputTokens: 400 } }),
      signal: AbortSignal.timeout(15000),
    });
    const data = await response.json();
    if (!response.ok) return NextResponse.json({ error: "Layanan AI sedang mencapai batas atau tidak tersedia. Rekomendasi komponen dan validasi lokal tetap dapat digunakan." }, { status: 502 });
    const insight = data?.candidates?.[0]?.content?.parts?.map((part: {text?: string}) => part.text || "").join("\n").trim();
    if (!insight) throw new Error("Empty response");
    return NextResponse.json({ insight });
  } catch {
    return NextResponse.json({ error: "Analisis AI gagal dimuat. Coba lagi nanti; kalkulasi dan kompatibilitas tetap tersedia." }, { status: 502 });
  }
}
