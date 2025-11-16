// app/profile/edit/page.tsx
import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
// import ProfileEditClient from "@/components/profile/ProfileEditClient";
import ProfileEditClient from "@/components/profile/ProfileEditClient";

export default async function ProfileEditPage() {
  // get session server-side (optional optimization)
  let session = null;
  try {
    session = (await getServerSession(authOptions as any)) as { user?: { email?: string } } | null;
  } catch (err) {
    console.warn("getServerSession failed in profile/edit:", err);
  }

  if (!session?.user?.email) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <h2 className="text-xl font-semibold">Not signed in</h2>
        <p className="text-gray-600">Please sign in to edit your profile.</p>
      </div>
    );
  }

  await connectDB();
  const user = await User.findOne({ email: session.user.email }).lean();
  if (!user) {
    return (
      <div className="max-w-3xl mx-auto p-6 text-red-600">
        User not found for session.
      </div>
    );
  }

  const safeUser = {
    id: String((user as any)._id),
    name: user.name ?? "",
    email: user.email ?? "",
    role: user.role ?? "patient",
    profile: user.profile ?? {},
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Edit profile</h1>
            <p className="text-sm text-gray-500">Update your personal information, specialties and contact details.</p>
          </div>
          <div className="text-sm">
            <a href="/profile" className="text-indigo-600 hover:underline">View profile</a>
          </div>
        </div>

        <div className="mt-6">
          {/* client form - pass initial user as JSON-serializable prop */}
          <ProfileEditClient initialUser={safeUser} />
        </div>
      </div>
    </div>
  );
}
