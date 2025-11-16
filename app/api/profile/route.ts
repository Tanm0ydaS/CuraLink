// app/api/profile/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

async function requireUserSession() {
  const session = await getServerSession(authOptions as any);
  if (!session?.user?.email) {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function GET() {
  try {
    const session = await requireUserSession();
    await connectDB();

    // find user by email from session
    const user = await User.findOne({ email: session.user.email }).lean();
    if (!user) return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 });

    // Do not send sensitive fields (e.g. password)
    const safe = {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      profile: user.profile || {},
      createdAt: user.createdAt,
    };

    return NextResponse.json({ ok: true, user: safe });
  } catch (err: any) {
    console.error("profile GET error:", err);
    return NextResponse.json({ ok: false, error: err.message || String(err) }, { status: 401 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await requireUserSession();
    await connectDB();

    const body = await req.json();
    const allowed = {
      name: body.name,
      profile: body.profile,
    };

    const updated = await User.findOneAndUpdate({ email: session.user.email }, { $set: allowed }, { new: true }).lean();
    if (!updated) return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 });

    const safe = {
      id: String(updated._id),
      name: updated.name,
      email: updated.email,
      role: updated.role,
      profile: updated.profile || {},
    };

    return NextResponse.json({ ok: true, user: safe });
  } catch (err: any) {
    console.error("profile PATCH error:", err);
    return NextResponse.json({ ok: false, error: err.message || String(err) }, { status: 400 });
  }
}
