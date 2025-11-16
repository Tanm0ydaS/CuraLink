// components/ChatBoxSocket.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

type Message = {
  id?: string;
  _id?: string;
  conversationId?: string;
  text?: string;
  from?: string;
  to?: string | null;
  createdAt?: string | Date;
};

export default function ChatBoxSocket({ conversationId, initialMessages }: { conversationId: string; initialMessages?: Message[] }) {
  const [messages, setMessages] = useState<Message[]>(initialMessages || []);
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [sending, setSending] = useState(false);
  const [text, setText] = useState("");

  useEffect(() => {
    const serverUrl = process.env.NEXT_PUBLIC_SOCKET_SERVER_URL || "http://localhost:4000";
    const socket = io(serverUrl, {
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("join", conversationId);
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    socket.on("new-message", (payload: Message) => {
      setMessages((prev) => {
        if (prev.some((m) => String(m.id || m._id) === String(payload.id || payload._id))) return prev;
        return [...prev, payload];
      });
    });

    return () => {
      if (socketRef.current?.connected) {
        socketRef.current.emit("leave", conversationId);
      }
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, [conversationId]);

  async function handleSend() {
    if (!text) return;
    setSending(true);

    const optimistic: Message = {
      id: `tmp-${Date.now()}`,
      text,
      from: "me",
      createdAt: new Date().toISOString(),
      conversationId,
    };
    setMessages((m) => [...m, optimistic]);
    setText("");

    try {
      const res = await fetch("/api/messages/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, text }),
      });
      const data = await res.json();
      if (!data.ok) {
        setMessages((m) => m.filter((x) => x.id !== optimistic.id));
        alert("Send failed: " + (data.error || "unknown"));
      } else {
        // Server will broadcast persisted message; socket event will arrive and de-duplicate
      }
    } catch (err) {
      setMessages((m) => m.filter((x) => x.id !== optimistic.id));
      alert("Network error");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="border p-3 rounded">
      <div className="mb-3 text-sm">Realtime: {connected ? "connected" : "disconnected"}</div>
      <div className="h-64 overflow-auto mb-3 space-y-2">
        {messages.map((m, i) => (
          <div key={(m.id || m._id) ?? i} className="p-2 border rounded">
            <div className="text-xs text-gray-600">{m.from}</div>
            <div>{m.text}</div>
            <div className="text-xs text-gray-400">{new Date(m.createdAt || Date.now()).toLocaleString()}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 p-2 border rounded"
          placeholder="Type a message..."
        />
        <button onClick={handleSend} disabled={sending} className="px-3 py-1 bg-blue-600 text-white rounded">
          Send
        </button>
      </div>
    </div>
  );
}
