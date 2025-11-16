// pages/api/socket.ts
import { NextApiRequest, NextApiResponse } from "next";
import { Server as IOServer } from "socket.io";
import { getToken } from "next-auth/jwt";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Message from "@/models/Message";
import Conversation from "@/models/Conversation";

const secret = process.env.NEXTAUTH_SECRET;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // only initialize once
  if (!res.socket.server.io) {
    console.log("✅ Creating Socket.io server...");
    const io = new IOServer(res.socket.server as any, {
      path: "/api/socket",
      cors: { origin: true, credentials: true },
    });

    io.use(async (socket, next) => {
      try {
        // Use getToken to read next-auth cookie from handshake headers
        const token = await getToken({ req: socket.request as any, secret });
        if (!token || !token?.email) {
          return next(new Error("Unauthorized"));
        }
        // attach user info to socket
        socket.data.user = { email: token.email, name: token.name, id: token.sub };
        return next();
      } catch (err) {
        return next(new Error("Auth error"));
      }
    });

    io.on("connection", async (socket) => {
      try {
        console.log("Socket connected:", socket.id, socket.data.user?.email);

        // join rooms for user's conversations (optional - load convos)
        await connectDB();
        const userEmail = socket.data.user.email;
        const user = await User.findOne({ email: userEmail }).lean();
        if (user) {
          const convos = await Conversation.find({
            participants: { $in: [user.email, String(user._id)] },
          })
            .limit(100)
            .lean();

          convos.forEach((c) => socket.join(`conv_${c._id}`));
        }

        socket.on("join", (payload: { conversationId: string }) => {
          if (!payload?.conversationId) return;
          socket.join(`conv_${payload.conversationId}`);
        });

        socket.on("message", async (payload: { conversationId: string; text: string; to?: string }) => {
          try {
            // minimal validation
            if (!payload?.conversationId || !payload?.text) return;
            // ensure user is participant
            const conv = await Conversation.findById(payload.conversationId).lean();
            if (!conv) {
              socket.emit("error", { message: "Conversation not found" });
              return;
            }
            const userEmail = socket.data.user.email;
            if (!conv.participants.includes(userEmail) && !conv.participants.includes(String(socket.data.user.id))) {
              socket.emit("error", { message: "Not participant" });
              return;
            }

            // save message
            const m = await Message.create({
              conversationId: payload.conversationId,
              from: userEmail,
              to: payload.to,
              text: payload.text,
            });

            // update conversation lastMessage
            await Conversation.findByIdAndUpdate(payload.conversationId, { $set: { lastMessage: payload.text, updatedAt: new Date() } });

            // emit to room
            io.to(`conv_${payload.conversationId}`).emit("message", {
              _id: String(m._id),
              conversationId: payload.conversationId,
              from: userEmail,
              text: payload.text,
              createdAt: m.createdAt,
            });
          } catch (err) {
            console.error("socket message err", err);
            socket.emit("error", { message: "Failed to send" });
          }
        });

        socket.on("disconnect", () => {
          console.log("Socket disconnected:", socket.id);
        });
      } catch (err) {
        console.error("socket connection handler err:", err);
      }
    });

    // attach to server so route handlers can access it too if needed
    (res.socket.server as any).io = io;
    console.log("Socket.io server attached.");
  }
  res.end();
}
