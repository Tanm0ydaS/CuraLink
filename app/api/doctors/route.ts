// app/api/doctors/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export async function GET(req: Request) {
  try {
    await connectDB();

    const url = new URL(req.url);
    const q = url.searchParams.get("q") || ""; // free-text query
    const specialty = url.searchParams.get("specialty") || "";

    // simple text search: match name or specialties
    const filter: any = { role: "doctor" };
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { "profile.bio": { $regex: q, $options: "i" } },
      ];
    }
    if (specialty) {
      filter["profile.specialties"] = { $in: [specialty] };
    }

    const doctors = await User.find(filter)
      .limit(50)
      .select("name email profile")
      .lean();
    return NextResponse.json({ ok: true, doctors });
  } catch (err: any) {
    console.error("GET /api/doctors error", err);
    return NextResponse.json(
      { ok: false, error: err?.message || String(err) },
      { status: 500 }
    );
  }
}
