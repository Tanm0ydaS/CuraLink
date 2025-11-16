// components/DoctorFinderClient.tsx (client component)
"use client";
import React, { useState } from "react";

export default function DoctorFinderClient() {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  async function search() {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/doctor-finder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q, topK: 10 }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "search failed");
      setResults(data.results);
    } catch (e) {
      alert(String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-4">
      <div className="flex gap-2">
        <input value={q} onChange={(e)=>setQ(e.target.value)} className="flex-1 p-2 border rounded" placeholder="Describe symptoms, location, preferences..." />
        <button onClick={search} disabled={loading} className="px-3 py-2 bg-indigo-600 text-white rounded">Search</button>
      </div>

      <div className="mt-4 space-y-2">
        {results?.map((r: any, i: number) => (
          <div key={i} className="p-3 border rounded bg-white">
            <div className="flex justify-between">
              <div>
                <div className="font-medium">{r.name || r.id}</div>
                <div className="text-sm text-gray-600">{r.reason || ""}</div>
              </div>
              <div className="text-sm text-gray-500">rank {r.rank} · score {Number(r.score).toFixed(3)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
