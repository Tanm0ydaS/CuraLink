// app/api/messages/conversations/create/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import Conversation from "@/models/Conversation";
import User from "@/models/User";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { participantEmail, title } = body || {};
    if (!participantEmail) return NextResponse.json({ ok: false, error: "Missing participantEmail" }, { status: 400 });

    const session = await getServerSession(authOptions as any);
    if (!session?.user?.email) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const me = await User.findOne({ email: session.user.email }).lean();
    if (!me) return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 });

    // prevent creating duplicate conversation with same two participants (order-insensitive)
    const participants = [me.email, participantEmail].sort();
    const existing = await Conversation.findOne({ participants }).lean();
    if (existing) return NextResponse.json({ ok: true, conversation: existing });

    const conv = await Conversation.create({ participants, title: title || `${me.name} & ${participantEmail}` });
    return NextResponse.json({ ok: true, conversation: conv });
  } catch (err: any) {
    console.error("create conversation error:", err);
    return NextResponse.json({ ok: false, error: err.message || String(err) }, { status: 500 });
  }
}
// app/api/messages/conversations/create/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import Conversation from "@/models/Conversation";
import User from "@/models/User";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { participantEmail, title } = body || {};
    if (!participantEmail) return NextResponse.json({ ok: false, error: "Missing participantEmail" }, { status: 400 });

    const session = (await getServerSession(authOptions as any)) as { user?: { email?: string } } | null;
    if (!session?.user?.email) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const me = await User.findOne({ email: session.user.email }).lean();
    if (!me) return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 });

    const participants = [me.email, participantEmail].sort();
    const existing = await Conversation.findOne({ participants }).lean();
    if (existing) return NextResponse.json({ ok: true, conversation: existing });

    const conv = await Conversation.create({ participants, title: title || `${me.name} & ${participantEmail}` });
    return NextResponse.json({ ok: true, conversation: conv });
  } catch (err: any) {
    console.error("create conversation error:", err);
    return NextResponse.json({ ok: false, error: err.message || String(err) }, { status: 500 });
  }
}
