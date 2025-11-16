// components/doctors/BookingModal.tsx
"use client";

import React from "react";
import BookingForm from "@/components/BookingForm";

export default function BookingModal({ doctorId, doctorName, onClose }: { doctorId: string; doctorName?: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <div className="relative w-full max-w-2xl bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <h3 className="text-lg font-semibold">Book an appointment</h3>
            <div className="text-sm text-gray-500">with {doctorName}</div>
          </div>
          <button onClick={onClose} className="px-3 py-1 text-gray-500 hover:text-gray-800">Close</button>
        </div>

        <div className="p-4">
          {/* Use your existing BookingForm (must accept doctorId and doctorName props) */}
          <BookingForm doctorId={doctorId} doctorName={doctorName} />
        </div>
      </div>
    </div>
  );
}
