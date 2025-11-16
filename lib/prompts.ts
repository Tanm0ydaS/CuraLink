// lib/prompts.ts
export function doctorFinderSystemPrompt() {
  return `You are an assistant that ranks doctors based on the patient's query. 
Return JSON only when asked; otherwise return brief text. Always be conservative and include a short safety disclaimer at the end.`;
}

export function doctorFinderUserPrompt(patientQuery: string, candidateDoctors: { id: string; name?: string; specialties?: string[]; location?: string; bio?: string; score?: number; }[]) {
  // Provide the top candidate docs and ask for final ranking + short reason each.
  const docsText = candidateDoctors.map((d, i) => `${i+1}. id: ${d.id}, name: ${d.name || ""}, specialties: ${d.specialties?.join(",") || ""}, location: ${d.location || ""}, score:${(d.score ?? 0).toFixed(4)}, bio: ${d.bio ?? ""}`).join("\n");

  return `Patient query:
${patientQuery}

Candidate doctors (from vector search, top ${candidateDoctors.length}):
${docsText}

Task:
Rank these doctors from best to worst for this patient and produce a JSON array of objects with fields:
- id (doctor id)
- rank (1 is best)
- score (0-1 confidence)
- reason (short 1-2 sentence justification)

Also include a short 'safety' field with a one-sentence disclaimer reminding to verify with clinical judgement.

Return valid JSON only.`;
}

export function clinicalInsightSystemPrompt() {
  return `You are a clinical assistant that reads physician consultation notes and returns a concise structured clinical summary, differential diagnoses, suggested tests, and next-step recommendations for the clinician. You must NOT provide definitive diagnoses; instead label differential diagnoses with likelihood levels. Output strictly in JSON and include a safety disclaimer.`;
}

export function clinicalInsightUserPrompt(note: string) {
  return `Consultation note:
${note}

Produce JSON with these keys:
- summary: short (1-3 sentences) clinical summary
- differentials: array of objects { name: string, likelihood: "high"|"medium"|"low", rationale: short string }
- suggested_tests: array of objects { test: string, reason: short string, urgency: "urgent"|"routine" }
- recommendations: array of short recommended next steps (1-3 items)
- safety: short safety/disclaimer
Return valid JSON only.`;
}
