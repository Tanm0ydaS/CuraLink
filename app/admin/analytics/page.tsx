// app/admin/analytics/page.tsx
import React from "react";
import { connectDB } from "@/lib/db";
import Appointment from "@/models/Appointment";
import User from "@/models/User";

export default async function AdminAnalytics() {
  await connectDB();
  // simple monthly counts for the last 6 months
  const now = new Date();
  const months: { label: string; count: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const count = await Appointment.countDocuments({ createdAt: { $gte: start, $lt: end } });
    months.push({ label: start.toLocaleString("default", { month: "short", year: "numeric" }), count });
  }
  const doctorCount = await User.countDocuments({ role: "doctor" });

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Analytics</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 bg-white rounded shadow">
          <h3 className="text-sm text-gray-500">Doctors</h3>
          <div className="text-2xl font-bold mt-2">{doctorCount}</div>
        </div>
        <div className="p-4 bg-white rounded shadow">
          <h3 className="text-sm text-gray-500">Appointments (last 6 months)</h3>
          <ul className="mt-3">
            {months.map((m) => (
              <li key={m.label} className="flex items-center justify-between py-2">
                <div className="text-sm">{m.label}</div>
                <div className="font-medium">{m.count}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
