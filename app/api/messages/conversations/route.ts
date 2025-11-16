// app/api/messages/conversations/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import Conversation from "@/models/Conversation";
import User from "@/models/User";

export async function GET() {
  try {
    const session = (await getServerSession(authOptions as any)) as { user?: { email?: string } } | null;
    if (!session?.user?.email) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const me = await User.findOne({ email: session.user.email }).lean();
    if (!me) return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 });

    const convos = await Conversation.find({ participants: { $in: [me.email, String(me._id)] } }).sort({ updatedAt: -1 }).lean();
    return NextResponse.json({ ok: true, conversations: convos });
  } catch (err: any) {
    console.error("conversations GET error:", err);
    return NextResponse.json({ ok: false, error: err.message || String(err) }, { status: 500 });
  }
}
