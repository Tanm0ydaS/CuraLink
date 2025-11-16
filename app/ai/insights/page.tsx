"use client";

import React, { useState } from "react";

export default function InsightGeneratorPage() {
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<any>(null);
  const [error, setError] = useState("");

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setInsight(null);

    try {
      const res = await fetch("/api/ai/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note }),
      });

      const json = await res.json();
      if (!json.ok) setError(json.error || "AI failed");
      else setInsight(json.insight);
    } catch (err: any) {
      setError(String(err));
    }

    setLoading(false);
  }

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-semibold">AI Clinical Insight Generator</h1>
      <p className="text-gray-600">
        Paste consultation notes. AI will generate a structured summary, differentials,
        tests, and next steps.
      </p>

      <form onSubmit={generate} className="space-y-4">
        <textarea
          placeholder="Write clinical notes here..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full p-3 border rounded-md min-h-[180px]"
          required
        />

        <button
          disabled={loading}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md"
        >
          {loading ? "Analyzing..." : "Generate Insights"}
        </button>
      </form>

      {error && <div className="text-red-600">{error}</div>}

      {insight && (
        <div className="space-y-4 bg-white p-4 border rounded-md shadow">
          <h3 className="text-xl font-semibold">AI Insight Report</h3>

          <div>
            <h4 className="font-semibold">Summary</h4>
            <p className="text-gray-700">{insight.summary}</p>
          </div>

          <div>
            <h4 className="font-semibold">Differential Diagnoses</h4>
            <ul className="list-disc ml-6 space-y-1">
              {insight.differentials?.map((d: any, i: number) => (
                <li key={i}>
                  <strong>{d.name}</strong> — {d.likelihood}, {d.rationale}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold">Suggested Tests</h4>
            <ul className="list-disc ml-6 space-y-1">
              {insight.suggested_tests?.map((t: any, i: number) => (
                <li key={i}>
                  <strong>{t.test}</strong> — {t.reason} ({t.urgency})
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold">Recommendations</h4>
            <ul className="list-disc ml-6 space-y-1">
              {insight.recommendations?.map((r: string, i: number) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-gray-500 pt-3">{insight.safety}</p>
        </div>
      )}
    </div>
  );
}
