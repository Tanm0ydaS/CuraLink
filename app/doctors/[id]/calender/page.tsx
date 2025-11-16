import { connectDB } from "@/lib/db";
import Appointment from "@/models/Appointment";
import User from "@/models/User";

export default async function CalendarPage({
  params,
}: {
  params: { id: string };
}) {
  await connectDB();
  const doctor = await User.findById(params.id).lean();
  const appts = await Appointment.find({ doctorId: params.id })
    .sort({ datetime: 1 })
    .lean();
  return (
    <div className='max-w-4xl mx-auto p-6'>
      <h1 className='text-2xl mb-4'>{doctor?.name} — Calendar</h1>
      <ul className='space-y-2'>
        {appts.map((a) => (
          <li key={a._id} className='p-3 border rounded'>
            <div>
              <strong>{a.patientName}</strong> —{" "}
              {new Date(a.datetime).toLocaleString()}
            </div>
            <div className='text-sm text-gray-600'>Status: {a.status}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
