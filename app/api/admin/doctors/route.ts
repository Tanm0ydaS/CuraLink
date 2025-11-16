// app/api/admin/doctors/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { requireAdmin } from "@/lib/adminAuth";

export async function GET(req: Request) {
  await requireAdmin(req);
  await connectDB();
  const doctors = await User.find({ role: "doctor" }).select("name email profile").lean();
  return NextResponse.json({ ok: true, doctors });
}

export async function POST(req: Request) {
  await requireAdmin(req);
  await connectDB();
  const body = await req.json();
  const doc = await User.create({ name: body.name, email: body.email, role: body.role || "doctor", profile: body.profile || {} });
  return NextResponse.json({ ok: true, doctor: doc });
}
