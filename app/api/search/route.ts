// app/api/search/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const q = url.searchParams.get("q")?.trim() || "";

    if (!q || q.length < 2) {
      return NextResponse.json({ ok: true, results: [] });
    }

    await connectDB();

    // Search doctors only
    const doctors = await User.find({
      role: "doctor",
      $or: [
        { name: { $regex: q, $options: "i" } },
        { "profile.specialties": { $regex: q, $options: "i" } },
        { "profile.bio": { $regex: q, $options: "i" } },
        { "profile.location": { $regex: q, $options: "i" } },
      ],
    })
      .select("name email profile specialties")
      .limit(20)
      .lean();

    return NextResponse.json({ ok: true, results: doctors });
  } catch (err: any) {
    console.error("Search error:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
