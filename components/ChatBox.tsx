"use client";
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

export default function ChatBoxSocket({ conversationId, initialMessages }: any) {
  const [messages, setMessages] = useState(initialMessages || []);
  const socketRef = useRef<any>();

  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000");
    socketRef.current = socket;
    socket.emit("join", conversationId);

    socket.on("new-message", (message: any) => {
      setMessages(m => [...m, message]);
    });

    return () => {
      socket.emit("leave", conversationId);
      socket.disconnect();
    };
  }, [conversationId]);

  async function send(text: string) {
    // post to server API to persist message
    const res = await fetch("/api/messages/send", {...});
    const data = await res.json();
    if (data.ok) {
      // optionally emit to socket if server persistence did not emit
      socketRef.current.emit("send-message", { conversationId, message: data.message });
    }
  }

  return (
    <div> ... chat UI ...</div>
  );
}
