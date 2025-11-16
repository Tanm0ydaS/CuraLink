// components/messages/ConversationsList.tsx
"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { getSocket } from "@/lib/socket";

type Conv = {
  _id: string;
  participants: string[];
  lastMessage?: string;
  updatedAt?: string;
  title?: string;
};

export default function ConversationsList({ onSelect }: { onSelect?: (id: string) => void }) {
  const [conversations, setConversations] = useState<Conv[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/messages/conversations");
        const j = await res.json();
        if (j?.ok && mounted) setConversations(j.conversations || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();

    // init socket and listen for messages to update preview
    const socket = getSocket();
    const onMessage = (msg: any) => {
      setConversations((prev) =>
        prev.map((c) => (String(c._id) === String(msg.conversationId) ? { ...c, lastMessage: msg.text, updatedAt: msg.createdAt } : c))
      );
    };
    socket.on("message", onMessage);

    return () => {
      mounted = false;
      socket.off("message", onMessage);
    };
  }, []);

  if (loading) return <div className="p-4">Loading conversations...</div>;
  if (!conversations.length) return <div className="p-4">No conversations yet</div>;

  return (
    <div className="space-y-3">
      {conversations.map((c) => (
        <div key={c._id} className="p-3 bg-white rounded-md shadow flex justify-between items-center">
          <div>
            <div className="font-medium">{c.title || c.participants.join(", ")}</div>
            <div className="text-sm text-gray-500">{c.lastMessage || "No messages yet"}</div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onSelect?.(c._id)}
              className="px-3 py-1 bg-indigo-600 text-white rounded"
            >
              Open
            </button>
            <Link href={`/messages/${c._id}`} className="px-3 py-1 border rounded">Open page</Link>
          </div>
        </div>
      ))}
    </div>
  );
}
