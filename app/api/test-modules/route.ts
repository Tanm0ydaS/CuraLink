// app/api/test-models/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/db";
import User from "../../../models/User";
import Appointment from "../../../models/Appointment";

export async function GET() {
  try {
    await connectDB();

    // Create sample doctor & patient if not exist
    let doctor = await User.findOne({ email: "dr.alice@example.com" });
    if (!doctor) {
      doctor = await User.create({
        role: "doctor",
        email: "dr.alice@example.com",
        name: "Dr. Alice",
        profile: { specialties: ["Internal Medicine"], location: "Dhaka" },
      });
    }

    let patient = await User.findOne({ email: "patient.bob@example.com" });
    if (!patient) {
      patient = await User.create({
        role: "patient",
        email: "patient.bob@example.com",
        name: "Bob Patient",
        profile: { location: "Dhaka" },
      });
    }

    // Create an appointment between them
    const start = new Date(Date.now() + 1000 * 60 * 60 * 24); // tomorrow
    const end = new Date(start.getTime() + 1000 * 60 * 30); // +30 min

    const appt = await Appointment.create({
      patientId: patient._id,
      doctorId: doctor._id,
      start,
      end,
      status: "requested",
      reason: "General consult",
    });

    return NextResponse.json({
      status: "ok",
      doctor: { id: doctor._id, email: doctor.email, name: doctor.name },
      patient: { id: patient._id, email: patient.email, name: patient.name },
      appointment: { id: appt._id, start: appt.start, status: appt.status },
    });
  } catch (err: any) {
    console.error("test-models route error:", err);
    return NextResponse.json({ status: "error", message: err?.message || String(err) }, { status: 500 });
  }
}
