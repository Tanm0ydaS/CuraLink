// app/admin/page.tsx
// Server component for Admin overview

import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Appointment from "@/models/Appointment";

export default async function AdminHome() {
  await connectDB();

  const doctorCount = await User.countDocuments({ role: "doctor" });
  const patientCount = await User.countDocuments({ role: "patient" });
  const apptCount = await Appointment.countDocuments();
  const recentAppts = await Appointment.find().sort({ createdAt: -1 }).limit(5).lean();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Admin dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded shadow">
          <div className="text-sm text-gray-500">Doctors</div>
          <div className="text-2xl font-bold">{doctorCount}</div>
        </div>
        <div className="p-4 bg-white rounded shadow">
          <div className="text-sm text-gray-500">Patients</div>
          <div className="text-2xl font-bold">{patientCount}</div>
        </div>
        <div className="p-4 bg-white rounded shadow">
          <div className="text-sm text-gray-500">Appointments</div>
          <div className="text-2xl font-bold">{apptCount}</div>
        </div>
      </div>

      <section className="bg-white rounded shadow p-4">
        <h2 className="text-lg font-medium mb-3">Recent appointments</h2>
        <ul className="space-y-2">
          {recentAppts.map((a: any) => (
            <li key={String(a._id)} className="p-3 border rounded flex items-center justify-between">
              <div>
                <div className="font-medium">{a.patientName}</div>
                <div className="text-sm text-gray-500">{new Date(a.datetime).toLocaleString()}</div>
              </div>
              <div className="text-sm">{a.status}</div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
