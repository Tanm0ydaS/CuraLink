// app/appointments/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Appointment from "@/models/Appointment";
import AppointmentList from "@/components/appointments/AppointmentList";

export default async function AppointmentsPage({}: any) {
  // get server-side session
  let session = null;
  try {
    session = (await getServerSession(authOptions as any)) as {
      user?: { id?: string; email?: string; name?: string };
    } | null;
  } catch (err) {
    console.warn("getServerSession error:", err);
  }

  if (!session?.user?.email) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <h2 className="text-xl font-semibold">Please sign in</h2>
        <p className="text-gray-600">You must be signed in to view your appointments.</p>
      </div>
    );
  }

  await connectDB();

  const user = await User.findOne({ email: session.user.email }).lean();
  if (!user) {
    return (
      <div className="max-w-3xl mx-auto p-6 text-red-600">
        User not found for session.
      </div>
    );
  }

  // Load appointments based on role
  let appts: any[] = [];
  if (user.role === "admin") {
    appts = await Appointment.find().sort({ createdAt: -1 }).lean();
  } else if (user.role === "doctor") {
    appts = await Appointment.find({ doctorId: String(user._id) }).sort({ createdAt: -1 }).lean();
  } else {
    appts = await Appointment.find({ patientEmail: user.email }).sort({ createdAt: -1 }).lean();
  }

  const initialAppointments = appts.map((a: any) => ({
    id: String(a._id),
    doctorId: a.doctorId ? String(a.doctorId) : null,
    patientName: a.patientName ?? a.patientEmail,
    patientEmail: a.patientEmail,
    datetime: a.datetime,
    status: a.status ?? "booked",
    createdAt: a.createdAt ?? null,
  }));

  const userInfo = { id: String(user._id), role: user.role, email: user.email, name: user.name ?? "" };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Appointments</h1>
      <div className="bg-white rounded shadow p-4">
        <AppointmentList initialAppointments={initialAppointments} currentUser={userInfo} />
      </div>
    </div>
  );
}
