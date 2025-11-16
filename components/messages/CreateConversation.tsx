// components/messages/CreateConversation.tsx
"use client";

import React, { useEffect, useState } from "react";

type UserShort = { _id?: string; email?: string; name?: string; role?: string };

export default function CreateConversation({ preselectEmail }: { preselectEmail?: string }) {
  const [selectedEmail, setSelectedEmail] = useState(preselectEmail || "");
  const [users, setUsers] = useState<UserShort[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    // fetch some candidate users (doctors) to message
    (async () => {
      try {
        const res = await fetch("/api/quick/users"); // helper endpoint below
        const j = await res.json();
        if (j?.ok) setUsers(j.users || []);
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);

  async function createConv(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/messages/conversations/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participantEmail: selectedEmail }),
      });
      const j = await res.json();
      if (!j.ok) setError(j.error || "Failed");
      else {
        setResult(j.conversation);
        // navigate to conversation page
        window.location.href = `/messages/${j.conversation._id}`;
      }
    } catch (err: any) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-4 bg-white rounded shadow">
      <h3 className="font-semibold mb-2">Start a message</h3>

      <form onSubmit={createConv} className="space-y-2">
        <label className="text-xs text-gray-600">Choose doctor (or enter email)</label>
        <select value={selectedEmail} onChange={(e) => setSelectedEmail(e.target.value)} className="w-full p-2 border rounded">
          <option value="">-- select doctor --</option>
          {users.map((u) => (
            <option key={u.email} value={u.email}>
              {u.name} — {u.email}
            </option>
          ))}
        </select>

        <div className="flex gap-2 mt-2">
          <button disabled={loading || !selectedEmail} type="submit" className="px-3 py-2 bg-indigo-600 text-white rounded">
            {loading ? "Creating..." : "Start chat"}
          </button>
        </div>

        {error && <div className="text-red-600 mt-2">{error}</div>}
        {result && <div className="text-green-600 mt-2">Conversation created — redirecting...</div>}
      </form>
    </div>
  );
}
