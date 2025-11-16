// app/messages/[conversationId]/page.tsx
import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import dynamic from "next/dynamic";

const ChatWindow = dynamic(() => import("@/components/messages/ChatWindow"), { ssr: false });

type SessionShape = { user?: { email?: string } } | null;

export default async function ConversationPage({ params }: { params: { conversationId: string } }) {
  let session = null as SessionShape;
  try {
    session = (await getServerSession(authOptions as any)) as SessionShape;
  } catch (err) {
    console.warn("getServerSession err in conversation page", err);
  }

  if (!session?.user?.email) {
    return <div className="p-6">Please sign in to view messages</div>;
  }

  await connectDB();
  const me = await User.findOne({ email: session.user.email }).lean();
  if (!me) return <div className="p-6">User not found</div>;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-xl font-semibold mb-4">Chat</h1>
      {/* @ts-ignore */}
      <ChatWindow conversationId={params.conversationId} currentUserEmail={me.email} />
    </div>
  );
}
