// app/api/protected/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions as any);
  if (!session) {
    return NextResponse.json({ ok: false, message: "Not authenticated" }, { status: 401 });
  }
  return NextResponse.json({ ok: true, session });
}
