// app/api/ai/insights/route.ts
import { NextResponse } from "next/server";
import { chatCompletion } from "@/lib/ai";
import { clinicalInsightSystemPrompt, clinicalInsightUserPrompt } from "@/lib/prompts";
import { connectDB } from "@/lib/db"; // optional if you want to log insights
import Note from "@/models/Note"; // optional: store insights

export async function POST(req: Request) {
  try {
    const { note, noteId } = await req.json();
    if (!note) return NextResponse.json({ ok: false, error: "Missing note" }, { status: 400 });

    // optional: connect DB if we will store the result
    await connectDB();

    const system = clinicalInsightSystemPrompt();
    const userPrompt = clinicalInsightUserPrompt(note);

    const messages = [
      { role: "system", content: system },
      { role: "user", content: userPrompt }
    ];

    const llmText = await chatCompletion(messages, { temperature: 0.0, max_tokens: 900 });

    // parse JSON strict
    let parsed: any = null;
    try {
      parsed = JSON.parse(llmText);
    } catch (parseErr) {
      // Try to extract JSON substring if model wrapped with text
      const jstart = llmText.indexOf("{");
      const jend = llmText.lastIndexOf("}");
      if (jstart >= 0 && jend > jstart) {
        try {
          parsed = JSON.parse(llmText.slice(jstart, jend+1));
        } catch (e) {
          // fallback: return raw LLM text and ask client to show it as text
          return NextResponse.json({ ok: true, raw: llmText, warning: "Could not parse JSON; returning raw text." });
        }
      } else {
        return NextResponse.json({ ok: true, raw: llmText, warning: "Could not parse JSON; returning raw text." });
      }
    }

    // Optional: store insight in DB associated with noteId
    if (noteId) {
      try {
        await Note.findByIdAndUpdate(noteId, { $set: { insight: parsed } }, { new: true });
      } catch (e) {
        console.warn("Failed saving insight to note:", e);
      }
    }

    // Safety: ensure a 'safety' field present
    if (!parsed.safety) parsed.safety = "AI-generated suggestions are not definitive. Use clinical judgment.";

    return NextResponse.json({ ok: true, insight: parsed });
  } catch (err: any) {
    console.error("insights error:", err);
    return NextResponse.json({ ok: false, error: err.message || String(err) }, { status: 500 });
  }
}
