// app/api/admin/appointments/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Appointment from "@/models/Appointment";
import { requireAdmin } from "@/lib/adminAuth";

export async function GET(req: Request) {
  await requireAdmin(req);
  await connectDB();
  const appts = await Appointment.find().sort({ createdAt: -1 }).limit(200).lean();
  return NextResponse.json({ ok: true, appointments: appts });
}

export async function PATCH(req: Request) {
  await requireAdmin(req);
  await connectDB();
  const body = await req.json();
  if (!body.id) return NextResponse.json({ ok: false, error: "Missing id" }, { status: 400 });
  const updated = await Appointment.findByIdAndUpdate(body.id, { $set: { status: body.status } }, { new: true }).lean();
  return NextResponse.json({ ok: true, appointment: updated });
}
