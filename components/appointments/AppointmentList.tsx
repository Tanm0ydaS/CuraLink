// components/appointments/AppointmentList.tsx
"use client";
import React, { useState } from "react";

type Appointment = {
  id: string;
  doctorId?: string | null;
  patientName?: string;
  patientEmail?: string;
  datetime?: string;
  status?: string;
};

export default function AppointmentList({ initialAppointments, currentUser }: { initialAppointments: Appointment[]; currentUser: any; }) {
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments || []);
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});

  async function updateStatus(apptId: string, newStatus: string) {
    setLoadingMap((s) => ({ ...s, [apptId]: true }));
    setAppointments((list) => list.map((a) => (a.id === apptId ? { ...a, status: newStatus } : a)));
    try {
      const res = await fetch("/api/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: apptId, status: newStatus }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        alert(`Failed: ${data?.error || res.status}`);
        window.location.reload();
      }
    } catch (err) {
      alert(`Network error: ${String(err)}`);
      window.location.reload();
    } finally {
      setLoadingMap((s) => ({ ...s, [apptId]: false }));
    }
  }

  async function cancelAppointment(apptId: string) {
    if (!confirm("Cancel this appointment?")) return;
    await updateStatus(apptId, "cancelled");
  }

  return (
    <div className="space-y-3">
      {appointments.length === 0 ? (
        <div className="p-4 text-gray-500">No appointments found.</div>
      ) : (
        appointments.map((a) => (
          <div key={a.id} className="p-4 border rounded-md flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <div className="font-medium">{a.patientName}</div>
              <div className="text-sm text-gray-600">{a.datetime ? new Date(a.datetime).toLocaleString() : "—"}</div>
              <div className="text-xs text-gray-400 mt-1">Doctor: {a.doctorId || "—"}</div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-sm">
                <span className={`px-3 py-1 rounded ${a.status === "booked" ? "bg-yellow-50 text-yellow-700" : a.status === "confirmed" ? "bg-indigo-50 text-indigo-700" : a.status === "cancelled" ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`}>
                  {a.status}
                </span>
              </div>

              {(currentUser.role === "admin" || currentUser.role === "doctor") && (
                <select value={a.status} onChange={(e) => updateStatus(a.id, e.target.value)} className="border rounded px-2 py-1 text-sm" disabled={!!loadingMap[a.id]}>
                  <option value="booked">booked</option>
                  <option value="confirmed">confirmed</option>
                  <option value="cancelled">cancelled</option>
                  <option value="completed">completed</option>
                </select>
              )}

              {currentUser.role === "patient" && a.status !== "cancelled" && (
                <button onClick={() => cancelAppointment(a.id)} disabled={!!loadingMap[a.id]} className="px-3 py-1 bg-red-600 text-white rounded text-sm">
                  {loadingMap[a.id] ? "Working..." : "Cancel"}
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
