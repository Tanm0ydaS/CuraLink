// app/admin/doctors/page.tsx
import React from "react";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import DoctorAdminList from "@/components/admin/DoctorAdminList";

export default async function AdminDoctors() {
  await connectDB();
  // fetch essentials
  const doctors = await User.find({ role: "doctor" }).select("name email profile").lean();
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Doctors</h1>
      <DoctorAdminList initialDoctors={doctors} />
    </div>
  );
}
