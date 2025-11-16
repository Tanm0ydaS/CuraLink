// app/messages/page.tsx
import React from "react";
import ConversationsList from "@/components/messages/ConversationsList";

export default function MessagesIndexPage() {
  return (
    <div className="max-w-5xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1">
        <h2 className="text-lg font-semibold mb-4">Conversations</h2>
        <ConversationsList onSelect={(id) => (window.location.href = `/messages/${id}`)} />
      </div>

      <div className="lg:col-span-2">
        <div className="p-6 bg-white rounded shadow text-center text-gray-500">Select a conversation to start chatting</div>
      </div>
    </div>
  );
}
