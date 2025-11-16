// app/api/quick/users/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export async function GET() {
  try {
    await connectDB();
    const docs = await User.find({ role: "doctor" }).select("name email profile").limit(50).lean();
    return NextResponse.json({ ok: true, users: docs });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ ok: false, error: err.message || String(err) }, { status: 500 });
  }
}
