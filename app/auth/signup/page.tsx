// app/auth/signup/page.tsx
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!name || !email || !password || !confirm) {
      setError("Please fill all fields.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role: "patient" }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error || data?.message || "Registration failed.");
      } else {
        setSuccess("Account created! Redirecting to sign in...");
        setTimeout(() => {
          router.push("/auth/signin");
        }, 1400);
      }
    } catch (err: any) {
      setError("Network error — try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto p-6">
      <div className="bg-white shadow rounded-lg p-8">
        <h1 className="text-2xl font-semibold mb-2">Create your CuraLink account</h1>
        <p className="text-sm text-gray-500 mb-6">Sign up to book appointments, message doctors and get AI insights.</p>

        {error && <div className="mb-4 text-sm text-red-700 bg-red-50 p-3 rounded">{error}</div>}
        {success && <div className="mb-4 text-sm text-green-700 bg-green-50 p-3 rounded">{success}</div>}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Full name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full p-3 border rounded" placeholder="Your full name" required />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="w-full p-3 border rounded" placeholder="you@example.com" required />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="w-full p-3 border rounded" placeholder="Choose a secure password" required />
            <div className="text-xs text-gray-400 mt-1">At least 6 characters</div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Confirm password</label>
            <input value={confirm} onChange={(e) => setConfirm(e.target.value)} type="password" className="w-full p-3 border rounded" placeholder="Re-type password" required />
          </div>

          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">Already have an account? <a href="/auth/signin" className="text-indigo-600 hover:underline">Login</a></div>
          </div>

          <div>
            <button type="submit" className="w-full px-4 py-3 bg-indigo-600 text-white rounded-md" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
