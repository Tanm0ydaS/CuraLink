// components/doctors/DoctorGrid.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import DoctorCard from "../DoctorCard";

type Doc = {
  id: string;
  name?: string;
  specialties?: string[];
  bio?: string;
  location?: string;
  email?: string;
  rating?: number;
};

export default function DoctorGrid({ initialDoctors, initialQuery }: { initialDoctors: Doc[]; initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery || "");
  const [doctors, setDoctors] = useState<Doc[]>(initialDoctors || []);
  const [loading, setLoading] = useState(false);

  // live search: if user types and submits we can optionally call API; for now we do client-side filter
  useEffect(() => {
    setDoctors(initialDoctors || []);
  }, [initialDoctors]);

  const filtered = useMemo(() => {
    if (!query?.trim()) return doctors;
    const q = query.trim().toLowerCase();
    return doctors.filter((d) => {
      return (
        String(d.name || "").toLowerCase().includes(q) ||
        (d.specialties || []).join(" ").toLowerCase().includes(q) ||
        String(d.location || "").toLowerCase().includes(q) ||
        String(d.bio || "").toLowerCase().includes(q)
      );
    });
  }, [doctors, query]);

  // fallback when initialDoctors empty — show demo cards
  const itemsToShow = filtered.length ? filtered : (doctors.length ? filtered : [
    { id: "demo1", name: "Dr. Aisha Khan", specialties: ["Cardiology"], location: "Dhaka", bio: "Experienced cardiologist", rating: 4.8 },
    { id: "demo2", name: "Dr. Rahul Mehta", specialties: ["General"], location: "Chittagong", bio: "Family physician", rating: 4.6 },
    { id: "demo3", name: "Dr. Lina Gomez", specialties: ["Endocrinology"], location: "Sylhet", bio: "Diabetes specialist", rating: 4.7 },
  ]);

  return (
    <div className="space-y-4">
      <div className="flex gap-4 items-center">
        <div className="flex-1">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, specialty, location..."
            className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        <button
          onClick={() => {
            // optional: try server side search by reloading page with query param
            if (!query.trim()) return;
            const url = new URL(window.location.href);
            url.pathname = "/doctors";
            url.searchParams.set("q", query.trim());
            window.location.href = url.toString();
          }}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md"
        >
          Search
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {itemsToShow.map((d) => (
          <DoctorCard key={d.id} doctor={d} />
        ))}
      </div>

      {/* optional: if filtered is empty show friendly message */}
      {filtered.length === 0 && doctors.length > 0 && (
        <div className="text-center text-gray-500 p-6">No doctors match your search. Try different keywords.</div>
      )}
    </div>
  );
}
