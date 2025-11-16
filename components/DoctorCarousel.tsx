// components/DoctorCarousel.tsx
"use client";

import React, { useEffect, useState } from "react";
import DoctorCard from "./DoctorCard";

const DEMO_DOCTORS = [
  { _id: "demo1", name: "Dr. Aisha Khan", specialties: ["Cardiology"], location: "Dhaka", rating: 4.8 },
  { _id: "demo2", name: "Dr. Rahul Mehta", specialties: ["General"], location: "Chittagong", rating: 4.6 },
  { _id: "demo3", name: "Dr. Lina Gomez", specialties: ["Endocrinology"], location: "Sylhet", rating: 4.7 },
  { _id: "demo4", name: "Dr. One", specialties: ["Cardiology"], location: "Dhaka", rating: 4.5 },
];

export default function DoctorCarousel() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/doctors");
        if (!res.ok) {
          console.warn("doctor fetch not ok", res.status);
          if (mounted) setDoctors(DEMO_DOCTORS);
          return;
        }
        const json = await res.json().catch(() => null);
        // support multiple response shapes
        let list: any[] = [];
        if (json == null) {
          list = DEMO_DOCTORS;
        } else if (Array.isArray(json)) {
          list = json;
        } else if (Array.isArray(json.doctors)) {
          list = json.doctors;
        } else if (Array.isArray(json.results)) {
          list = json.results;
        } else if (Array.isArray(json.vector_candidates)) {
          // some AI endpoints return vector_candidates
          list = json.vector_candidates;
        } else {
          // fallback to demo
          list = DEMO_DOCTORS;
        }

        if (mounted) setDoctors(list.slice(0, 12));
      } catch (err) {
        console.warn("failed loading doctors", err);
        if (mounted) setDoctors(DEMO_DOCTORS);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div>
      <div className="relative">
        <div className="flex gap-4 overflow-x-auto py-2 px-1 scroll-smooth">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="w-72 h-48 p-4 bg-white rounded-xl shadow animate-pulse" />
            ))
          ) : doctors.length === 0 ? (
            <div className="text-gray-500 p-6">No doctors found yet.</div>
          ) : (
            doctors.map((d: any) => (
              <DoctorCard key={d.id ?? d._id ?? d.doctorId ?? JSON.stringify(d).slice(0,8)} doctor={d} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
