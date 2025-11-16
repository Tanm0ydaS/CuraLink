// app/api/admin/doctors/[id]/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { requireAdmin } from "@/lib/adminAuth";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  await requireAdmin(req);
  await connectDB();
  const body = await req.json();
  const updated = await User.findByIdAndUpdate(params.id, { $set: body }, { new: true }).lean();
  return NextResponse.json({ ok: true, doctor: updated });
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  await requireAdmin(req);
  await connectDB();
  await User.findByIdAndDelete(params.id);
  return NextResponse.json({ ok: true });
}
