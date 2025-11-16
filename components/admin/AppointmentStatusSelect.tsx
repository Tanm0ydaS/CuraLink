// components/admin/AppointmentStatusSelect.tsx
"use client";

import React, { useState } from "react";

type Props = {
  apptId: string;
  initialStatus: string;
  onUpdated?: () => void; // optional callback to refresh parent
};

export default function AppointmentStatusSelect({ apptId, initialStatus, onUpdated }: Props) {
  const [status, setStatus] = useState<string>(initialStatus || "booked");
  const [loading, setLoading] = useState(false);

  async function updateStatus(newStatus: string) {
    // optimistic UI: set local
    setStatus(newStatus);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: apptId, status: newStatus }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        // revert UI on error
        alert(`Failed to update status: ${data?.error || res.status}`);
        setStatus(initialStatus);
      } else {
        // success
        onUpdated?.();
      }
    } catch (err: any) {
      alert(`Network error: ${String(err)}`);
      setStatus(initialStatus);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="inline-flex items-center gap-2">
      <select
        value={status}
        onChange={(e) => updateStatus(e.target.value)}
        disabled={loading}
        className="border rounded px-2 py-1 text-sm bg-white"
      >
        <option value="booked">booked</option>
        <option value="confirmed">confirmed</option>
        <option value="cancelled">cancelled</option>
        <option value="completed">completed</option>
      </select>

      {loading && (
        <svg className="animate-spin w-4 h-4 text-gray-500" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeOpacity="0.2" />
          <path d="M22 12a10 10 0 00-10-10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
}
