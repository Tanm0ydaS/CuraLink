// components/DoctorCardSolid.tsx
"use client";
import React from "react";
import Link from "next/link";

type Props = {
  id: string;
  name: string;
  bio?: string;
  specialties?: string[];
  location?: string;
  email?: string;
  onQuickBook?: (id: string) => void;
};

export default function DoctorCardSolid({
  id,
  name,
  bio,
  specialties = [],
  location,
  email,
  onQuickBook,
}: Props) {
  const initials = name
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <article className='bg-white rounded-2xl shadow-md p-5 hover:shadow-lg transition-shadow'>
      <div className='flex gap-4'>
        <div className='shrink-0'>
          <div className='w-16 h-16 rounded-full bg-linear-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-xl'>
            {initials}
          </div>
        </div>
        <div className='flex-1'>
          <div className='flex items-start justify-between gap-4'>
            <div>
              <h3 className='text-lg font-semibold'>
                <Link href={`/doctors/${id}`} className='hover:underline'>
                  {name}
                </Link>
              </h3>
              <p className='text-sm text-gray-600 mt-1 line-clamp-2'>
                {bio || "Experienced clinician"}
              </p>
            </div>
            <div className='flex flex-col items-end gap-2'>
              <Link
                href={`/doctors/${id}`}
                className='text-sm px-3 py-1 border rounded text-indigo-600 hover:bg-indigo-50'
              >
                View
              </Link>
              <button
                onClick={() => onQuickBook?.(id)}
                className='text-sm px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700'
              >
                Quick book
              </button>
            </div>
          </div>

          <div className='mt-3 flex items-center justify-between text-xs text-gray-500'>
            <div>
              {specialties.length
                ? specialties.slice(0, 3).join(", ")
                : "General"}
            </div>
            <div>{location || "—"}</div>
          </div>

          <div className='mt-2 text-xs text-gray-400'>
            Email: {email || "private"}
          </div>
        </div>
      </div>
    </article>
  );
}
