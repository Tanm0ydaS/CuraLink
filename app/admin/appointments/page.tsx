// app/admin/appointments/page.tsx
import { connectDB } from "@/lib/db";
import Appointment from "@/models/Appointment";
import User from "@/models/User";
import AppointmentStatusSelect from "@/components/admin/AppointmentStatusSelect";

export default async function AdminAppointments() {
  await connectDB();

  // load appointments (server-side)
  const appts: any[] = await Appointment.find().sort({ createdAt: -1 }).limit(200).lean();

  // We need some doctor name lookup to show useful info; batch fetch doctors referenced
  const doctorIds = Array.from(new Set(appts.map((a) => String(a.doctorId)).filter(Boolean)));
  const doctors = doctorIds.length ? await User.find({ _id: { $in: doctorIds } }).select("name").lean() : [];
  const doctorMap = new Map<string, any>(doctors.map((d: any) => [String(d._id), d]));

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Appointments</h1>

      <div className="space-y-3">
        {appts.length === 0 ? (
          <div className="p-4 bg-white rounded shadow text-gray-500">No appointments found.</div>
        ) : (
          appts.map((a: any) => {
            const doc = doctorMap.get(String(a.doctorId));
            return (
              <div key={String(a._id)} className="p-4 bg-white rounded shadow flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div>
                  <div className="font-medium">{a.patientName}</div>
                  <div className="text-sm text-gray-500">{new Date(a.datetime).toLocaleString()}</div>
                  <div className="text-xs text-gray-400">Doctor: {doc?.name || String(a.doctorId)}</div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Client component handles onChange (no event handlers in server component) */}
                  <AppointmentStatusSelect apptId={String(a._id)} initialStatus={a.status || "booked"} />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
