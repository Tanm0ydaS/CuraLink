// components/InsightPanel.tsx
"use client";

import React, { useEffect, useState } from "react";

type Insight = {
  brief_summary?: string;
  problem_list?: string[];
  top_differentials?: Array<{ diagnosis: string; reasoning?: string; likelihood_percent?: number }>;
  suggested_tests?: string[];
  recommended_next_steps?: string[];
  questions_for_patient?: string[];
  safety_disclaimer?: string;
  raw?: any;
};

export default function InsightPanel({ consultationNoteId, initialNote, patientId, doctorId }: { consultationNoteId?: string; initialNote?: string; patientId?: string; doctorId?: string }) {
  const [note, setNote] = useState(initialNote || "");
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<Insight | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<any>({});
  const [saving, setSaving] = useState(false);
  const [saveResult, setSaveResult] = useState<any>(null);

  useEffect(() => {
    // reset selections when new insight appears
    setSelected({});
    setSaveResult(null);
  }, [insight]);

  async function generate() {
    setLoading(true);
    setError(null);
    setInsight(null);
    try {
      const res = await fetch("/api/ai/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note, consultationNoteId }),
      });
      const data = await res.json();
      if (!data.ok) {
        setError(JSON.stringify(data.error || data));
        setLoading(false);
        return;
      }
      setInsight(data.insight);
    } catch (e: any) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  function toggleSelection(path: string, value: any) {
    // path is like 'problem_list:0' or 'top_differentials:1'
    setSelected((prev: any) => {
      const next = { ...(prev || {}) };
      if (!next[path]) next[path] = value;
      else delete next[path];
      return next;
    });
  }

  async function saveSelected() {
    if (!insight) return;
    setSaving(true);
    setSaveResult(null);
    try {
      // build selections object from selected map
      const selections: any = {};
      // problem_list
      if (insight.problem_list) {
        selections.problem_list = insight.problem_list.filter((_, i) => selected[`problem_list:${i}`]);
      }
      if (insight.top_differentials) {
        selections.top_differentials = insight.top_differentials.filter((_, i) => selected[`top_differentials:${i}`]);
      }
      if (insight.suggested_tests) {
        selections.suggested_tests = insight.suggested_tests.filter((_, i) => selected[`suggested_tests:${i}`]);
      }
      if (insight.recommended_next_steps) {
        selections.recommended_next_steps = insight.recommended_next_steps.filter((_, i) => selected[`recommended_next_steps:${i}`]);
      }
      if (insight.questions_for_patient) {
        selections.questions_for_patient = insight.questions_for_patient.filter((_, i) => selected[`questions_for_patient:${i}`]);
      }

      const payload = {
        patientId,
        doctorId,
        insight,
        selections,
        consultationNoteId,
      };

      const res = await fetch("/api/ai/insights/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data.ok) {
        setSaveResult({ ok: false, error: data.error || data });
      } else {
        setSaveResult({ ok: true, chartEntryId: data.chartEntryId, auditId: data.auditId });
      }
    } catch (e: any) {
      setSaveResult({ ok: false, error: String(e) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-4 border rounded">
      <h3 className="text-lg font-medium mb-2">AI Clinical Insight</h3>

      <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={8} className="w-full p-2 border rounded" />

      <div className="mt-2 flex gap-2">
        <button onClick={generate} disabled={loading || !note} className="px-3 py-1 bg-blue-600 text-white rounded">
          {loading ? "Generating..." : "Generate Insight"}
        </button>
      </div>

      {error && <div className="mt-3 text-red-600">Error: {error}</div>}

      {insight && (
        <div className="mt-4 bg-gray-50 p-3 rounded">
          <div className="mb-2"><strong>Summary:</strong> {insight.brief_summary}</div>

          <div className="mb-2">
            <strong>Problems (click to select):</strong>
            <ul className="list-disc ml-6">
              {(insight.problem_list || []).map((p, i) => {
                const key = `problem_list:${i}`;
                return (
                  <li key={key} className="cursor-pointer" onClick={() => toggleSelection(key, p)}>
                    <input type="checkbox" checked={!!selected[key]} readOnly className="mr-2" />
                    {p}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mb-2">
            <strong>Top Differentials (click to select):</strong>
            <ul className="list-decimal ml-6">
              {(insight.top_differentials || []).map((d: any, i) => {
                const key = `top_differentials:${i}`;
                return (
                  <li key={key} className="cursor-pointer" onClick={() => toggleSelection(key, d)}>
                    <input type="checkbox" checked={!!selected[key]} readOnly className="mr-2" />
                    <div><strong>{d.diagnosis}</strong> ({d.likelihood_percent ?? "?"}%)</div>
                    <div className="text-sm text-gray-700">{d.reasoning}</div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mb-2">
            <strong>Suggested Tests (click to select):</strong>
            <ul className="list-disc ml-6">{(insight.suggested_tests || []).map((t, i) => {
              const key = `suggested_tests:${i}`;
              return <li key={key} className="cursor-pointer" onClick={() => toggleSelection(key, t)}><input type="checkbox" checked={!!selected[key]} readOnly className="mr-2" />{t}</li>;
            })}</ul>
          </div>

          <div className="mb-2">
            <strong>Next Steps (click to select):</strong>
            <ul className="list-disc ml-6">{(insight.recommended_next_steps || []).map((s, i) => {
              const key = `recommended_next_steps:${i}`;
              return <li key={key} className="cursor-pointer" onClick={() => toggleSelection(key, s)}><input type="checkbox" checked={!!selected[key]} readOnly className="mr-2" />{s}</li>;
            })}</ul>
          </div>

          <div className="mb-2">
            <strong>Questions to ask patient:</strong>
            <ul className="list-disc ml-6">{(insight.questions_for_patient || []).map((q, i) => {
              const key = `questions_for_patient:${i}`;
              return <li key={key} className="cursor-pointer" onClick={() => toggleSelection(key, q)}><input type="checkbox" checked={!!selected[key]} readOnly className="mr-2" />{q}</li>;
            })}</ul>
          </div>

          <div className="mt-2 text-sm text-red-600">
            <strong>Disclaimer:</strong> {insight.safety_disclaimer || "This is AI assistance only — verify clinically."}
          </div>

          <div className="mt-3 flex gap-2">
            <button onClick={saveSelected} disabled={saving} className="px-3 py-1 bg-green-600 text-white rounded">
              {saving ? "Saving..." : "Save selected to chart"}
            </button>
            <button onClick={() => { setInsight(null); setSelected({}); }} className="px-3 py-1 bg-gray-200 rounded">Reset</button>
          </div>

          {saveResult && (
            <div className="mt-3">
              {saveResult.ok ? <div className="text-green-700">Saved to chart: {saveResult.chartEntryId}</div> : <div className="text-red-700">Save failed: {JSON.stringify(saveResult.error)}</div>}
            </div>
          )}

          <details className="mt-2">
            <summary className="cursor-pointer">Raw AI output</summary>
            <pre className="text-xs bg-white p-2 mt-2 rounded">{JSON.stringify(insight.raw ?? insight, null, 2)}</pre>
          </details>
        </div>
      )}
    </div>
  );
}
