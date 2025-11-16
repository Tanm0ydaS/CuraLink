// app/api/messages/send/route.ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import Message from "@/models/Message";
import Conversation from "@/models/Conversation";
import User from "@/models/User";
import mongoose from "mongoose";
import { sendNotificationEmail, sendNotificationSms } from "@/lib/notifications";

// If Node < 18, uncomment the following and install node-fetch:
// import fetch from "node-fetch";

/** Lightweight lean type for user documents returned by .lean() */
type UserLean = {
  _id?: string;
  email?: string;
  name?: string;
  profile?: {
    phone?: string;
    [k: string]: any;
  };
};

const BodySchema = z.object({
  conversationId: z.string().optional(),
  to: z.string().optional(),
  text: z.string().optional(),
  attachments: z.array(z.object({ url: z.string(), filename: z.string().optional(), mimetype: z.string().optional() })).optional(),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions as any);
  if (!session) return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });

  const body = await req.json();
  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: parsed.error.errors }, { status: 400 });

  const { conversationId, to, text, attachments } = parsed.data;

  await connectDB();

  let convId = conversationId;
  // if no conversationId, create/find a 1:1 conversation
  if (!convId) {
    if (!to) return NextResponse.json({ ok: false, error: "to or conversationId required" }, { status: 400 });
    const existing = await Conversation.findOne({ participants: { $all: [session.user.id, to], $size: 2 } });
    if (existing) convId = existing._id.toString();
    else {
      const newConv = await Conversation.create({ participants: [session.user.id, to], lastAt: new Date() });
      convId = newConv._id.toString();
    }
  }

  // persist message
  const msgDoc = await Message.create({
    conversationId: convId,
    from: session.user.id,
    to: to || null,
    text,
    attachments,
    createdAt: new Date(),
  });

  // update conversation lastMessage/lastAt
  await Conversation.findByIdAndUpdate(convId, { lastMessage: text || (attachments ? "[attachment]" : ""), lastAt: new Date() });

  // broadcast to socket server (server-to-server)
  try {
    const socketServerUrl = process.env.SOCKET_SERVER_URL || "http://localhost:4000";
    const room = `conversation:${convId}`;
    const payload = {
      id: msgDoc._id,
      conversationId: convId,
      text: msgDoc.text,
      from: msgDoc.from,
      to: msgDoc.to,
      createdAt: msgDoc.createdAt,
    };

    const emitResp = await fetch(`${socketServerUrl}/emit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-server-secret": process.env.SOCKET_SERVER_SECRET || "dev-secret",
      },
      body: JSON.stringify({ room, event: "new-message", payload }),
    });

    console.log("Socket emit status:", emitResp.status);
    try {
      const bodyText = await emitResp.text();
      console.log("Socket emit body:", bodyText);
    } catch (e) {}
  } catch (err) {
    console.error("Failed to notify socket server:", err);
    // message is persisted — do not fail the API
  }

  // ===== Notification block (safe types) =====
  (async () => {
    try {
      // Determine recipient id (if 'to' provided use it; otherwise try to pick the other participant)
      let recipientId = to || null;
      if (!recipientId && convId) {
        const conv = await Conversation.findById(convId).lean();
        if (conv && Array.isArray((conv as any).participants)) {
          recipientId = (conv as any).participants.find((p: any) => String(p) !== String(session.user.id));
        }
      }

      if (!recipientId) return;

      const recipientRaw = await User.findById(recipientId).lean();
      const recipient = recipientRaw as UserLean | null;

      const senderName = session.user?.name || session.user?.email || "A user";

      if (recipient?.email) {
        const subject = `New secure message from ${senderName} on CuraLink`;
        const textBody = `${senderName} sent you a secure message. Sign in to your account to view it.`;
        try {
          await sendNotificationEmail(recipient.email, subject, textBody);
        } catch (e) {
          console.error("Failed to send notification email:", e);
        }
      }

      const phone = recipient?.profile?.phone;
      if (phone) {
        try {
          await sendNotificationSms(phone, `${senderName} sent you a message on CuraLink. Sign in to view it.`);
        } catch (e) {
          console.error("Failed to send notification SMS:", e);
        }
      }
    } catch (notifyErr) {
      console.error("Notification flow error:", notifyErr);
    }
  })();

  return NextResponse.json({ ok: true, message: msgDoc });
}
