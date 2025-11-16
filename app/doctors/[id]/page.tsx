// app/doctors/[id]/page.tsx

import { connectDB } from "@/lib/db";
import User from "@/models/User";
import BookingForm from "@/components/BookingForm";
import CreateConversation from "@/components/messages/CreateConversation";

interface DoctorPageProps {
  params: {
    id: string;
  };
}

export default async function DoctorPage({ params }: DoctorPageProps) {
  await connectDB();

  const doctor = await User.findById(params.id).lean();

  if (!doctor || doctor.role !== "doctor") {
    return (
      <div className="max-w-3xl mx-auto py-10 text-center text-red-600">
        Doctor not found.
      </div>
    );
  }

  // Safe name fallback: prefer doctor.name, then profile.fullName, then email, then generic text
  const name =
    (doctor.name && String(doctor.name).trim()) ||
    (doctor.profile?.fullName && String(doctor.profile.fullName).trim()) ||
    (doctor.email && String(doctor.email)) ||
    "Dr. —";

  const specialties = Array.isArray(doctor.profile?.specialties) && doctor.profile!.specialties.length
    ? doctor.profile!.specialties.join(", ")
    : doctor.profile?.specialty || "General Physician";

  const bio = doctor.profile?.bio || "No biography provided.";

  const location =
    doctor.profile?.location ||
    doctor.profile?.city ||
    doctor.profile?.address ||
    "Location not available";

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      {/* ==== Top Section ==== */}
      <div className="bg-white shadow rounded-xl p-6 mb-8 border border-gray-200">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{name}</h1>

        <p className="text-gray-600 mb-1">
          <span className="font-medium">Specialties:</span> {specialties}
        </p>

        <p className="text-gray-600 mb-1">
          <span className="font-medium">Location:</span> {location}
        </p>

        <p className="text-gray-700 mt-3 leading-relaxed">{bio}</p>

        {/* Action Buttons */}
        <div className="flex gap-4 mt-6">
          {/* Start Chat */}
          <CreateConversation preselectEmail={doctor.email} />

          {/* You can add other CTA buttons here (e.g., "Call", "Share profile") */}
        </div>
      </div>

      {/* ==== Booking Form Section ==== */}
      <div className="bg-white border border-gray-200 shadow rounded-xl p-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-800">
          Book an Appointment with {name}
        </h2>

        <BookingForm doctorId={String(doctor._id)} doctorName={name} />
      </div>
    </div>
  );
}
