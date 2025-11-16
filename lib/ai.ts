// lib/ai.ts
import fetch from "node-fetch";

const OPENAI_API_KEY = process.env.OPENAI_API_KEY!;
const OPENAI_BASE_URL = process.env.OPENAI_BASE_URL?.replace(/\/$/, "") ?? "https://api.openai.com";
const EMBED_MODEL = process.env.OPENAI_EMBED_MODEL ?? "text-embedding-3-small";
const CHAT_MODEL = process.env.OPENAI_COMPLETION_MODEL ?? "gpt-4o-mini";

if (!OPENAI_API_KEY) {
  console.warn("OPENAI_API_KEY is not set. AI features will not work until set.");
}

export async function embedText(text: string): Promise<number[]> {
  if (!OPENAI_API_KEY) throw new Error("OPENAI_API_KEY not defined");

  const body = {
    input: text,
    model: EMBED_MODEL,
  };

  const res = await fetch(`${OPENAI_BASE_URL}/v1/embeddings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Embedding request failed: ${res.status} ${txt}`);
  }

  const json = await res.json();
  // model response shape: { data: [ { embedding: [...] } ] }
  return json.data[0].embedding as number[];
}

export function cosineSimilarity(a: number[], b: number[]) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    const va = a[i] ?? 0;
    const vb = b[i] ?? 0;
    dot += va * vb;
    na += va * va;
    nb += vb * vb;
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

export async function chatCompletion(messages: { role: "system" | "user" | "assistant"; content: string }[], opts?: { temperature?: number; max_tokens?: number; }) {
  if (!OPENAI_API_KEY) throw new Error("OPENAI_API_KEY not defined");
  const payload: any = {
    model: CHAT_MODEL,
    messages,
    temperature: opts?.temperature ?? 0.2,
  };
  if (opts?.max_tokens) payload.max_tokens = opts.max_tokens;

  const res = await fetch(`${OPENAI_BASE_URL}/v1/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Chat request failed: ${res.status} ${txt}`);
  }

  const json = await res.json();
  const choice = json.choices?.[0];
  // Many models return .message.content
  return choice?.message?.content ?? "";
}
