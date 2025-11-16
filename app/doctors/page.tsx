// app/doctors/page.tsx
import React from "react";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import DoctorGrid from "@/components/doctors/DoctorGrid";

export default async function DoctorsPage({
  searchParams,
}: {
  searchParams?: { q?: string };
}) {
  // optional server-side search param (we still support client search)
  const q = searchParams?.q ?? "";

  await connectDB();

  // fetch doctors from DB; only selected safe fields to avoid sending huge objects
  const docs = await User.find({ role: "doctor" })
    .select("name profile email rating")
    .lean()
    .catch(() => [] as any[]);

  // normalize for client (JSON safe)
  const doctors = (docs || []).map((d: any) => ({
    id: String(d._id),
    name: d.name ?? "",
    email: d.email ?? "",
    specialties: d.profile?.specialties ?? [],
    bio: d.profile?.bio ?? "",
    location: d.profile?.location ?? "",
    rating: typeof d.rating === "number" ? d.rating : undefined,
  }));

  // Pass initial list to client component for interactivity
  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Find a doctor</h1>
          <p className="text-sm text-gray-500">Search doctors by specialty, name or location. Book instantly or view full profile.</p>
        </div>
      </div>

      {/* doctor grid client component */}
      <DoctorGrid initialDoctors={doctors} initialQuery={q} />
    </div>
  );
}
