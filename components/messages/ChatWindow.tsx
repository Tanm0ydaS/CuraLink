// components/messages/ChatWindow.tsx
"use client";
import React, { useEffect, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";

type Msg = {
  _id: string;
  conversationId: string;
  from: string;
  text: string;
  createdAt: string;
};

export default function ChatWindow({ conversationId, currentUserEmail }: { conversationId: string; currentUserEmail: string }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`/api/messages/${conversationId}`);
        const j = await res.json();
        if (j?.ok && mounted) setMessages(j.messages || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();

    const socket = getSocket();
    socket.emit("join", { conversationId });
    const onMessage = (msg: Msg) => {
      if (String(msg.conversationId) === String(conversationId)) {
        setMessages((prev) => [...prev, msg]);
      }
    };
    socket.on("message", onMessage);

    return () => {
      mounted = false;
      socket.off("message", onMessage);
    };
  }, [conversationId]);

  useEffect(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), [messages.length]);

  async function sendMessage(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!text.trim()) return;
    const socket = getSocket();
    if (socket && socket.connected) {
      socket.emit("message", { conversationId, text: text.trim() });
      setText("");
      return;
    }
    // fallback: POST
    try {
      const res = await fetch(`/api/messages/${conversationId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const j = await res.json();
      if (j?.ok) {
        setMessages((prev) => [...prev, j.message]);
        setText("");
      }
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="flex flex-col h-[540px] bg-white rounded shadow">
      <div className="p-3 border-b">Chat</div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading ? <div>Loading...</div> : messages.map((m) => (
          <div key={m._id} className={`max-w-[75%] p-3 rounded ${m.from === currentUserEmail ? "ml-auto bg-indigo-50" : "bg-gray-100"}`}>
            <div className="text-sm">{m.text}</div>
            <div className="text-xs text-gray-400 mt-1">{new Date(m.createdAt).toLocaleString()}</div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={sendMessage} className="p-3 border-t flex gap-3">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message..." className="flex-1 p-2 border rounded" />
        <button type="submit" className="px-3 py-2 bg-indigo-600 text-white rounded">Send</button>
      </form>
    </div>
  );
}
