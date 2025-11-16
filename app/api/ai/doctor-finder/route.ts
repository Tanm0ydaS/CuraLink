// app/api/ai/doctor-finder/route.ts
import { NextResponse } from "next/server";
import { embedText, cosineSimilarity, chatCompletion } from "@/lib/ai";
import { doctorFinderSystemPrompt, doctorFinderUserPrompt } from "@/lib/prompts";
import { connectDB } from "@/lib/db";
import DoctorEmbedding from "@/models/DoctorEmbedding";

type RequestBody = {
  query: string;
  location?: string;
  topK?: number;
};

export async function POST(req: Request) {
  try {
    const body = await req.json() as RequestBody;
    if (!body?.query) return NextResponse.json({ ok: false, error: "Missing query" }, { status: 400 });

    const topK = Math.min(body.topK ?? 10, 50);

    await connectDB();

    // 1) embed the patient query
    const qEmb = await embedText(body.query);

    // 2) fetch candidate docs from DB (we'll fetch many and compute exact cosine similarity)
    const allDocs = await DoctorEmbedding.find().lean(); // small-scale approach
    // If you have many docs, fetch a subset by location/specialty first.

    // 3) compute cosine similarity and pick topK
    const scored = allDocs.map(doc => {
      return {
        id: String(doc.doctorId),
        name: doc.name,
        specialties: doc.specialties || [],
        location: doc.location,
        bio: doc.bio,
        score: cosineSimilarity(qEmb, doc.embedding as number[]),
      };
    });

    scored.sort((a,b) => b.score - a.score);
    const top = scored.slice(0, topK);

    // 4) call LLM to rerank and explain (optional but gives human-readable reasons)
    const system = doctorFinderSystemPrompt();
    const userPrompt = doctorFinderUserPrompt(body.query, top);
    const msg = [
      { role: "system", content: system },
      { role: "user", content: userPrompt }
    ];

    const llmResponse = await chatCompletion(msg, { temperature: 0.2, max_tokens: 800 });

    // Try parse JSON from the model response (model should return JSON)
    let parsed: any = null;
    try {
      parsed = JSON.parse(llmResponse);
    } catch (e) {
      // fallback: construct a simple JSON from our scores
      parsed = top.map((t, i) => ({ id: t.id, rank: i+1, score: t.score, reason: `Vector similarity score ${t.score.toFixed(4)}` }));
    }

    return NextResponse.json({ ok: true, results: parsed, raw_llm: llmResponse, vector_candidates: top });
  } catch (err: any) {
    console.error("doctor-finder error:", err);
    return NextResponse.json({ ok: false, error: err.message || String(err) }, { status: 500 });
  }
}
