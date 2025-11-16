// components/Hero.tsx
"use client";

import React, { useState, useEffect } from "react";
import { MagnifyingGlassIcon } from "./icons";

export default function Hero() {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggest, setSuggest] = useState<string | null>(null);

  // small client-side suggestion demo (no server call required)
  useEffect(() => {
    if (!q) return setSuggest(null);
    const t = setTimeout(() => {
      // a tiny "smart" suggestion derived from query — feel free to replace by API call
      setSuggest(q.length > 20 ? "Try: urgent cardiology consult, near me" : `Search for “${q}”`);
    }, 350);
    return () => clearTimeout(t);
  }, [q]);

  const doSearch = () => {
    if (!q.trim()) return;
    // redirect to search results or doctor finder page
    window.location.href = `/doctors?q=${encodeURIComponent(q.trim())}`;
  };

  return (
    <header className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
      <div className="space-y-6">
        <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight tracking-tighter">
          Find the right doctor fast — with AI help.
        </h1>
        <p className="text-lg text-gray-600 max-w-xl">
          Tell us your symptoms, preferences, or location and CuraLink will
          match you to top clinicians, book appointments and provide clinicians with
          AI summaries to help care decisions.
        </p>

        <div className="mt-4">
          <div className="relative max-w-2xl">
            <span className="absolute left-3 top-2 text-gray-400"><MagnifyingGlassIcon className="w-5 h-5" /></span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && doSearch()}
              className="w-full pl-12 pr-36 py-3 rounded-2xl border shadow-sm bg-white focus:ring-2 focus:ring-indigo-300"
              placeholder="Search doctors, specialties, conditions, or location..."
              aria-label="Search doctors"
            />
            <button
              onClick={doSearch}
              className="absolute right-2 top-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition"
              aria-label="Search"
            >
              {loading ? "Searching..." : "Find Doctors"}
            </button>
          </div>
          {suggest && (
            <div className="mt-2 text-sm text-indigo-600">{suggest}</div>
          )}

          <div className="mt-6 flex gap-3">
            <a href="/doctors" className="px-4 py-2 bg-white border rounded-lg hover:shadow">Browse doctors</a>
            <a href="/appointments" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">My appointments</a>
          </div>
        </div>

        <div className="mt-6 flex gap-6 text-sm text-gray-600">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center">⚡</div>
            <div>
              <div className="font-medium">Smart matching</div>
              <div className="text-xs">AI ranks doctors by fit & distance</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center">🔒</div>
            <div>
              <div className="font-medium">Secure</div>
              <div className="text-xs">Patient data encrypted end-to-end</div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative">
        <div className="rounded-2xl overflow-hidden shadow-xl bg-gradient-to-br from-indigo-50 to-white p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm text-gray-500">Next available</div>
              <div className="font-medium">Dr. Priya Shah — Cardiology</div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">In-person</div>
              <div className="font-semibold">Today • 3:15 PM</div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 border">
            <div className="text-sm text-gray-600 mb-2">Quick booking</div>
            <div className="flex items-center gap-3">
              <input className="flex-1 p-2 border rounded" placeholder="Your name" />
              <button className="px-4 py-2 bg-indigo-600 text-white rounded">Book now</button>
            </div>
            <div className="text-xs text-gray-400 mt-2">Free cancellation 24hrs before appointment</div>
          </div>
        </div>

        <div className="absolute -bottom-6 -right-6 w-48 h-48 rounded-2xl bg-gradient-to-tr from-purple-400 to-pink-400 opacity-40 blur-3xl transform rotate-6" />
      </div>
    </header>
  );
}
