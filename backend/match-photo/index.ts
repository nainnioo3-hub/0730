import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
const MODEL = "gemini-flash-latest";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { refImages, targetImage } = await req.json();

    const parts: Record<string, unknown>[] = [];
    refImages.forEach((img: { base64: string; mimeType: string }, i: number) => {
      parts.push({ text: `기준 인물 ${i + 1}의 얼굴 사진:` });
      parts.push({ inlineData: { mimeType: img.mimeType, data: img.base64 } });
    });
    parts.push({
      text: "아래는 검사 대상 사진입니다. 위에서 제시한 기준 인물들이 이 사진 한 장 안에 전부 등장하는지 판단하세요.",
    });
    parts.push({
      inlineData: { mimeType: targetImage.mimeType, data: targetImage.base64 },
    });
    parts.push({
      text: '모든 기준 인물이 대상 사진에 전부 등장하면 true, 한 명이라도 없으면 false만 판단해 다음 JSON 형식으로만 답하세요: {"included": true 또는 false}',
    });

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.1 },
        }),
      }
    );

    const data = await geminiRes.json();
    if (!geminiRes.ok) {
      return new Response(JSON.stringify({ error: data }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
    const parsed = JSON.parse(text);

    return new Response(JSON.stringify({ included: !!parsed.included }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
