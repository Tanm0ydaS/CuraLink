"use client";
import React, { useEffect, useState } from "react";

export default function ChatPanel({ conversationId }: { conversationId: string }) {
  const [messages, setMessages] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/messages/list?conversationId=${conversationId}`);
      const data = await res.json();
      if (data.ok) setMessages(data.messages);
    }
    load();
  }, [conversationId]);

  return (
    <div className="border p-4">
      <div className="h-64 overflow-auto mb-3">
        {messages.map(m => <div key={String(m._id)}><strong>{m.from}</strong>: {m.text}</div>)}
      </div>
      {/* For realtime: use ChatBox from B1 or ChatBoxSocket from B2 */}
    </div>
  );
}
