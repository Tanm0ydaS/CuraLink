// app/auth/signin/page.tsx
"use client";

import React, { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotStatus, setForgotStatus] = useState<string | null>(null);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }
    setLoading(true);
    try {
      // Try next-auth credentials signIn first (non-redirect)
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
      } as any);

      // signIn returns an object if redirect:false was passed
      if (res && (res as any).error) {
        // fallback: try calling /api/auth/login if you have it
        const fallback = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await fallback.json().catch(() => null);
        if (fallback.ok) {
          // assume server sets cookie; reload to reflect auth state
          router.push("/");
        } else {
          setError(data?.error || data?.message || "Invalid credentials");
        }
      } else {
        // success — redirect to home
        router.push("/");
      }
    } catch (err: any) {
      setError(err?.message || "Sign in failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    setForgotStatus(null);
    if (!forgotEmail) {
      setForgotStatus("Please enter an email.");
      return;
    }
    setForgotStatus("Sending reset link...");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        setForgotStatus("If an account exists, a password reset email has been sent.");
      } else {
        setForgotStatus(data?.error || "Failed to send reset email.");
      }
    } catch (err: any) {
      setForgotStatus("Network error — please try again.");
    }
  }

  return (
    <div className="max-w-xl mx-auto p-6">
      <div className="bg-white shadow rounded-lg p-8">
        <h1 className="text-2xl font-semibold mb-2">Sign in to CuraLink</h1>
        <p className="text-sm text-gray-500 mb-6">Access your account to book appointments and use AI features.</p>

        {error && <div className="mb-4 text-sm text-red-700 bg-red-50 p-3 rounded">{error}</div>}

        <form onSubmit={handleSignIn} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
              className="w-full p-3 border rounded focus:ring-2 focus:ring-indigo-200"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
              className="w-full p-3 border rounded focus:ring-2 focus:ring-indigo-200"
              placeholder="Your password"
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">Don't have an account? <a href="/auth/signup" className="text-indigo-600 hover:underline">Sign up</a></div>
            <button type="button" onClick={() => setShowForgot(true)} className="text-sm text-indigo-600 hover:underline">Forgot?</button>
          </div>

          <div>
            <button
              type="submit"
              className="w-full px-4 py-3 bg-indigo-600 text-white rounded-md font-medium disabled:opacity-60"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          Or continue with
        </div>

        <div className="mt-3 flex gap-3">
          {/* Placeholder buttons for OAuth providers (configure next-auth to use these) */}
          <button onClick={() => signIn("google")} className="flex-1 px-3 py-2 border rounded-md text-sm">Google</button>
          <button onClick={() => signIn("github")} className="flex-1 px-3 py-2 border rounded-md text-sm">GitHub</button>
        </div>
      </div>

      {/* Forgot password modal */}
      {showForgot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowForgot(false)} />
          <div className="relative bg-white rounded-lg p-6 w-full max-w-md shadow-lg">
            <h3 className="text-lg font-semibold mb-2">Reset password</h3>
            <p className="text-sm text-gray-600 mb-4">Enter your account email and we'll send a reset link if the account exists.</p>

            <form onSubmit={handleForgot} className="space-y-3">
              <input
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                type="email"
                required
                placeholder="you@example.com"
                className="w-full p-3 border rounded"
              />
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowForgot(false)} className="px-3 py-2 border rounded">Cancel</button>
                <button type="submit" className="px-3 py-2 bg-indigo-600 text-white rounded">Send reset</button>
              </div>
            </form>

            {forgotStatus && <div className="mt-3 text-sm text-gray-700">{forgotStatus}</div>}
          </div>
        </div>
      )}
    </div>
  );
}
