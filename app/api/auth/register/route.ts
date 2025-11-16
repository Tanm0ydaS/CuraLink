// app/api/auth/register/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { hash } from "bcryptjs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, name, role = "patient" } = body;

    if (!email || !password) {
      return NextResponse.json({ error: "email and password required" }, { status: 400 });
    }

    await connectDB();

    const existing = await User.findOne({ email });
    if (existing) {
      return NextResponse.json({ error: "User already exists" }, { status: 409 });
    }

    const passwordHash = await hash(password, 10);

    const user = await User.create({
      role,
      email,
      name,
      passwordHash,
      createdAt: new Date(),
    });

    return NextResponse.json({ ok: true, id: user._id, email: user.email });
  } catch (err: any) {
    console.error("register error:", err);
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 });
  }
}
