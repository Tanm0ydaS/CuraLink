// components/doctors/DoctorCard.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import BookingModal from "./BookingModal";

type Doc = {
  id: string;
  name?: string;
  specialties?: string[];
  bio?: string;
  location?: string;
  email?: string;
  rating?: number;
};

function stableRating(seed?: string | number) {
  if (!seed) return "4.6";
  // deterministic simple hash -> fraction -> 1 decimal rating between 4.0 and 5.5
  const s = String(seed);
  let sum = 0;
  for (let i = 0; i < s.length; i++) sum = (sum * 31 + s.charCodeAt(i)) >>> 0;
  const frac = (sum % 1000) / 1000;
  const val = 4.0 + frac * 1.5;
  return (Math.round(val * 10) / 10).toFixed(1);
}

export default function DoctorCard({ doctor }: { doctor: Doc }) {
  const [openBooking, setOpenBooking] = useState(false);
  const id = doctor.id || (doctor as any)._id || null;
  const name = doctor.name || "Dr. —";
  const specialties = Array.isArray(doctor.specialties) ? doctor.specialties.join(", ") : String(doctor.specialties || "");
  const location = doctor.location || "Unknown";
  const rating = doctor.rating != null ? Number(doctor.rating).toFixed(1) : stableRating(doctor.id || doctor.name);

  return (
    <>
      <article className="bg-white rounded-xl shadow border overflow-hidden flex flex-col">
        <div className="p-4 flex gap-3">
          <div className="w-14 h-14 rounded-md bg-linear-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
            {String(name).split(" ").map(s => s[0] ?? "").slice(0,2).join("")}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <div className="font-medium truncate">{name}</div>
              <div className="text-sm text-yellow-600 font-semibold">⭐ {rating}</div>
            </div>
            <div className="text-xs text-gray-500 truncate">{specialties || "General practice"}</div>
            <div className="text-xs text-gray-400 mt-2 truncate">{location}</div>
            <p className="mt-2 text-sm text-gray-700 line-clamp-3">{doctor.bio || "Experienced clinician with patient-centered care."}</p>
          </div>
        </div>

        <div className="mt-auto px-4 pb-4">
          <div className="flex items-center gap-2">
            <Link href={id ? `/doctors/${id}` : "/doctors"} className="px-3 py-2 rounded-md border hover:bg-gray-50 text-sm">
              View
            </Link>

            <button
              onClick={() => setOpenBooking(true)}
              className="px-3 py-2 rounded-md bg-indigo-600 text-white text-sm"
            >
              Book
            </button>

            <div className="ml-auto text-xs text-gray-400">Accepting new patients</div>
          </div>
        </div>
      </article>

      {/* booking modal */}
      {openBooking && id && (
        <BookingModal doctorId={id} doctorName={name} onClose={() => setOpenBooking(false)} open={false} />
      )}
    </>
  );
}
