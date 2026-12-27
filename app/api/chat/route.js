// Ye server par chalta hai, isliye API key browser tak nahi jaati
const MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];

export async function POST(req) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return fail("GEMINI_API_KEY set nahi hai", 500);

  const body = await req.json().catch(() => null);
  const messages = body?.messages;
  const valid =
    Array.isArray(messages) &&
    messages.length > 0 &&
    messages.every((m) => typeof m?.text === "string" && m.text.length <= 4000);
  if (!valid) return fail("Message khali ya bahut lamba hai", 400);

  const contents = messages.slice(-11).map((m) => ({
    role: m.role === "model" ? "model" : "user",
    parts: [{ text: m.text }],
  }));

  // chuna hua model pehle, fail ho to doosra
  const order = [...MODELS].sort((a) => (a === body.model ? -1 : 1));

  for (const model of order) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: "You are a helpful assistant. Reply in the user's language, briefly." }] },
          contents,
        }),
      }
    );
    const data = await res.json().catch(() => ({}));
    const reply = data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("");
    if (res.ok && reply) return Response.json({ reply, model });
    console.error(model, res.status, data.error?.message);
  }
  return fail("Gemini se jawab nahi aaya. Thodi der baad try karo.", 502);
}

function fail(error, status) {
  return Response.json({ error }, { status });
}
