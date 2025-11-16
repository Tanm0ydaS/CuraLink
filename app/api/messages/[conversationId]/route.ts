// app/api/messages/[conversationId]/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import Conversation from "@/models/Conversation";
import Message from "@/models/Message";
import User from "@/models/User";

type SafeSession = {
  user?: { id?: string; email?: string; name?: string };
} | null;

/* -------------------------------------------------
   GET MESSAGES IN A CONVERSATION
--------------------------------------------------*/
export async function GET(
  req: Request,
  { params }: { params: { conversationId: string } }
) {
  try {
    const session = (await getServerSession(authOptions)) as SafeSession;

    if (!session?.user?.email)
      return NextResponse.json(
        { ok: false, error: "Unauthorized" },
        { status: 401 }
      );

    await connectDB();

    const me = await User.findOne({ email: session.user.email }).lean();
    if (!me)
      return NextResponse.json(
        { ok: false, error: "User not found" },
        { status: 404 }
      );

    const { conversationId } = params;
    if (!conversationId)
      return NextResponse.json(
        { ok: false, error: "Missing conversationId" },
        { status: 400 }
      );

    const conv = await Conversation.findById(conversationId).lean();
    if (!conv)
      return NextResponse.json(
        { ok: false, error: "Conversation not found" },
        { status: 404 }
      );

    // ensure participant
    const meId = String(me._id);
    if (!conv.participants.includes(me.email) && !conv.participants.includes(meId)) {
      return NextResponse.json(
        { ok: false, error: "Forbidden" },
        { status: 403 }
      );
    }

    const messages = await Message.find({ conversationId })
      .sort({ createdAt: 1 })
      .lean();

    return NextResponse.json({ ok: true, messages });
  } catch (err: any) {
    console.error("messages GET error:", err);
    return NextResponse.json(
      { ok: false, error: err.message || String(err) },
      { status: 500 }
    );
  }
}

/* -------------------------------------------------
   POST: SEND MESSAGE IN CONVERSATION
--------------------------------------------------*/
export async function POST(
  req: Request,
  { params }: { params: { conversationId: string } }
) {
  try {
    const session = (await getServerSession(authOptions)) as SafeSession;

    if (!session?.user?.email)
      return NextResponse.json(
        { ok: false, error: "Unauthorized" },
        { status: 401 }
      );

    await connectDB();

    const me = await User.findOne({ email: session.user.email }).lean();
    if (!me)
      return NextResponse.json(
        { ok: false, error: "User not found" },
        { status: 404 }
      );

    const body = await req.json();
    const { text, to } = body;
    const { conversationId } = params;

    if (!conversationId || !text)
      return NextResponse.json(
        { ok: false, error: "Missing fields" },
        { status: 400 }
      );

    const conv = await Conversation.findById(conversationId).lean();
    if (!conv)
      return NextResponse.json(
        { ok: false, error: "Conversation not found" },
        { status: 404 }
      );

    const meId = String(me._id);
    if (!conv.participants.includes(me.email) && !conv.participants.includes(meId)) {
      return NextResponse.json(
        { ok: false, error: "Forbidden" },
        { status: 403 }
      );
    }

    const msg = await Message.create({
      conversationId,
      from: me.email,
      to,
      text,
    });

    // update last message
    await Conversation.findByIdAndUpdate(conversationId, {
      $set: { lastMessage: text, updatedAt: new Date() },
    });

    return NextResponse.json({ ok: true, message: msg });
  } catch (err: any) {
    console.error("messages POST error:", err);
    return NextResponse.json(
      { ok: false, error: err.message || String(err) },
      { status: 500 }
    );
  }
}
