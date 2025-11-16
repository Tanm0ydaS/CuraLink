// components/DoctorPageClient.tsx
"use client";
import React from "react";
import BookingModal from "./BookingModal";
import DoctorCardSolid from "./DoctorCardSolid";

export default function DoctorPageClient({ id, name, bio, specialties, location, email }: any) {
  const [open, setOpen] = React.useState(false);
  return (
    <div>
      <DoctorCardSolid id={id} name={name} bio={bio} specialties={specialties} location={location} email={email} onQuickBook={() => setOpen(true)} />
      <div className="mt-6">
        <button onClick={() => setOpen(true)} className="px-4 py-2 bg-indigo-600 text-white rounded">Book appointment</button>
      </div>

      <BookingModal open={open} onClose={() => setOpen(false)} doctorId={id} doctorName={name} />
    </div>
  );
}
