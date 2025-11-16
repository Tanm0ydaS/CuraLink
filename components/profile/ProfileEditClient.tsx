// components/profile/ProfileEditClient.tsx
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

type IUserProfile = {
  phone?: string;
  bio?: string;
  specialties?: string[];
  location?: string;
  avatarUrl?: string;
};

type IUserSafe = {
  id: string;
  name?: string;
  email?: string;
  role?: string;
  profile?: IUserProfile;
};

export default function ProfileEditClient({ initialUser }: { initialUser: IUserSafe }) {
  const router = useRouter();

  const [name, setName] = useState(initialUser.name || "");
  const [phone, setPhone] = useState(initialUser.profile?.phone || "");
  const [bio, setBio] = useState(initialUser.profile?.bio || "");
  const [location, setLocation] = useState(initialUser.profile?.location || "");
  const [specialties, setSpecialties] = useState((initialUser.profile?.specialties || []).join(", "));
  const [avatarUrl, setAvatarUrl] = useState(initialUser.profile?.avatarUrl || "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  async function onSave(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setMessage(null);

    if (!name.trim()) {
      setMessage({ type: "error", text: "Name is required." });
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: name.trim(),
        profile: {
          phone: phone.trim(),
          bio: bio.trim(),
          location: location.trim(),
          specialties: specialties.split(",").map(s => s.trim()).filter(Boolean),
          avatarUrl: avatarUrl.trim(),
        },
      };

      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setMessage({ type: "error", text: data?.error || data?.message || "Failed to save profile." });
      } else {
        setMessage({ type: "success", text: "Profile updated successfully." });
        // refresh the server page or redirect back to profile view
        setTimeout(() => {
          router.push("/profile");
        }, 900);
      }
    } catch (err: any) {
      setMessage({ type: "error", text: String(err) });
    } finally {
      setLoading(false);
    }
  }

  function onReset() {
    setName(initialUser.name || "");
    setPhone(initialUser.profile?.phone || "");
    setBio(initialUser.profile?.bio || "");
    setLocation(initialUser.profile?.location || "");
    setSpecialties((initialUser.profile?.specialties || []).join(", "));
    setAvatarUrl(initialUser.profile?.avatarUrl || "");
    setMessage(null);
  }

  return (
    <form onSubmit={onSave} className="space-y-4">
      {message && (
        <div className={`p-3 rounded ${message.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Full name</label>
          <input value={name} onChange={(e)=>setName(e.target.value)} className="w-full p-2 border rounded" />
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1">Phone</label>
          <input value={phone} onChange={(e)=>setPhone(e.target.value)} className="w-full p-2 border rounded" />
        </div>
      </div>

      <div>
        <label className="block text-xs text-gray-500 mb-1">Location</label>
        <input value={location} onChange={(e)=>setLocation(e.target.value)} className="w-full p-2 border rounded" />
      </div>

      <div>
        <label className="block text-xs text-gray-500 mb-1">Specialties / Interests (comma separated)</label>
        <input value={specialties} onChange={(e)=>setSpecialties(e.target.value)} className="w-full p-2 border rounded" />
      </div>

      <div>
        <label className="block text-xs text-gray-500 mb-1">Bio</label>
        <textarea value={bio} onChange={(e)=>setBio(e.target.value)} rows={5} className="w-full p-2 border rounded" />
      </div>

      <div>
        <label className="block text-xs text-gray-500 mb-1">Avatar URL (optional)</label>
        <input value={avatarUrl} onChange={(e)=>setAvatarUrl(e.target.value)} className="w-full p-2 border rounded" placeholder="https://..." />
      </div>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={loading} className="px-4 py-2 bg-indigo-600 text-white rounded">
          {loading ? "Saving..." : "Save changes"}
        </button>

        <button type="button" onClick={onReset} className="px-3 py-2 border rounded">Reset</button>

        <button type="button" onClick={() => router.push("/profile")} className="ml-auto text-sm text-gray-600 hover:underline">
          Cancel
        </button>
      </div>
    </form>
  );
}
