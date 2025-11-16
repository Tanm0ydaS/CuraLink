"use client";

import React, { useState } from "react";

export default function DoctorFinderPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [error, setError] = useState("");

  async function runFinder(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResults([]);

    try {
      const res = await fetch("/api/ai/doctor-finder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, topK: 6 }),
      });

      const json = await res.json();
      if (!json.ok) {
        setError(json.error || "AI error");
      } else {
        setResults(json.results || []);
      }
    } catch (err: any) {
      setError(String(err));
    }
    setLoading(false);
  }

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-semibold">AI Doctor Finder</h1>
      <p className="text-gray-600">
        Describe your symptoms, preferences or question. The AI will recommend the best
        matched doctors.
      </p>

      <form onSubmit={runFinder} className="space-y-4">
        <textarea
          placeholder="Example: chest pain, shortness of breath, prefer female cardiologist in Dhaka"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full p-3 border rounded-md min-h-[120px]"
          required
        />

        <button
          disabled={loading}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md"
        >
          {loading ? "Analyzing..." : "Find Doctors"}
        </button>
      </form>

      {error && <div className="text-red-600">{error}</div>}

      <div className="space-y-4">
        {results.map((r, i) => (
          <div key={i} className="p-4 border rounded-md bg-white shadow">
            <h3 className="font-semibold text-lg">Doctor #{i + 1}</h3>
            <div className="text-sm text-gray-700">
              <strong>Doctor ID:</strong> {r.id} <br />
              <strong>Score:</strong> {r.score} <br />
              <strong>Reason:</strong> {r.reason}
            </div>

            <a
              href={`/doctors/${r.id}`}
              className="inline-block mt-2 px-3 py-1 bg-indigo-600 text-white rounded"
            >
              View Profile
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
