// app/api/messages/create-conversation/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import Conversation from "@/models/Conversation";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions as any);
  if (!session) return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });

  const body = await req.json();
  const { participantIds, metadata } = body;
  if (!participantIds || !Array.isArray(participantIds) || participantIds.length < 2) {
    return NextResponse.json({ ok: false, error: "participantIds required (array of at least 2)" }, { status: 400 });
  }

  await connectDB();
  const conv = await Conversation.create({ participants: participantIds, metadata });
  return NextResponse.json({ ok: true, conversation: conv });
}
