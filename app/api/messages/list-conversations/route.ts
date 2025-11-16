// app/api/messages/list-conversations/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import Conversation from "@/models/Conversation";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions as any);
  if (!session) return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });

  await connectDB();
  const convs = await Conversation.find({ participants: session.user.id })
    .sort({ updatedAt: -1 })
    .lean();
  return NextResponse.json({ ok: true, conversations: convs });
}
