// app/api/doctors/[id]/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Appointment from "@/models/Appointment";
import mongoose from "mongoose";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const { id } = params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { ok: false, error: "invalid id" },
        { status: 400 }
      );
    }
    const doctor = await User.findById(id).select("name email profile").lean();
    if (!doctor)
      return NextResponse.json(
        { ok: false, error: "not found" },
        { status: 404 }
      );

    // Optionally return existing appointments for availability collision checks
    const upcoming = await Appointment.find({
      doctorId: id,
      status: { $in: ["requested", "confirmed"] },
      start: { $gte: new Date() },
    })
      .select("start end")
      .lean();

    return NextResponse.json({ ok: true, doctor, upcoming });
  } catch (err: any) {
    console.error("GET /api/doctors/:id error", err);
    return NextResponse.json(
      { ok: false, error: err?.message || String(err) },
      { status: 500 }
    );
  }
}
