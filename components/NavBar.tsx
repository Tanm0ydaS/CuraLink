// components/NavBar.tsx
"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signIn, signOut } from "next-auth/react";
import { MagnifyingGlassIcon } from "./icons";

/**
 * NavBar
 * - shows login/signup when not signed in
 * - shows avatar + dropdown when signed in
 * - includes a search input that navigates to /doctors?q=...
 */

export default function NavBar() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // close dropdown on outside click
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!dropdownRef.current) return;
      if (!dropdownRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, []);

  const doSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const qtrim = (q || "").trim();
    if (!qtrim) return;
    router.push(`/doctors?q=${encodeURIComponent(qtrim)}`);
  };

  const avatarLabel = session?.user?.name
    ? String(session.user.name)
    : session?.user?.email
    ? String(session.user.email).split("@")[0]
    : "U";

  return (
    <header className="w-full bg-white/70 backdrop-blur sticky top-0 z-50 border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* left - brand */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-linear-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold shadow">
                CL
              </div>
              <div className="hidden md:block">
                <div className="font-semibold text-sm">CuraLink</div>
                <div className="text-xs text-gray-500 -mt-0.5">AI-assisted healthcare</div>
              </div>
            </Link>
          </div>

          {/* center - search */}
          {/* <form onSubmit={doSearch} className="flex-1 max-w-2xl mx-6">
            <div className="relative">
              <span className="absolute left-3 top-2 text-gray-400">
                <MagnifyingGlassIcon className="w-5 h-5" />
              </span>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search doctors, specialties, conditions..."
                className="w-full pl-11 pr-32 py-2 rounded-full border shadow-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200"
                aria-label="Search doctors"
              />
              <button
                type="submit"
                className="absolute right-4 top-1.5 px-3 py-1.5 rounded-md bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
                aria-label="Search"
              >
                Search
              </button>
            </div>
          </form> */}

          {/* right - links / user */}
          <nav className="flex items-center gap-3">
            <Link href="/doctors" className="hidden sm:inline-block px-3 py-1 rounded hover:bg-gray-50">Doctors</Link>
            <Link href="/appointments" className="px-3 py-1 rounded bg-indigo-50 text-indigo-700 hidden sm:inline-block">Appointments</Link>

            {/* auth buttons / avatar */}
            {status === "loading" ? (
              <div className="px-3 py-1 rounded border">Loading...</div>
            ) : session?.user ? (
              // signed-in
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setOpen((v) => !v)}
                  aria-label="Open profile menu"
                  className={`flex items-center gap-2 w-10 h-10 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-transform ${
                    open ? "scale-95" : "hover:scale-105"
                  }`}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-medium"
                    style={{ background: "linear-gradient(135deg,#7c3aed,#fb7185)" }}
                  >
                    {avatarLabel.slice(0, 2).toUpperCase()}
                  </div>
                </button>

                {/* dropdown */}
                {open && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border overflow-hidden z-50 animate-fade-in">
                    <div className="p-3 border-b">
                      <div className="font-medium">{session.user.name ?? session.user.email}</div>
                      <div className="text-xs text-gray-500">{session.user.email}</div>
                    </div>

                    <div className="p-2">
                      <Link href="/profile" className="block px-3 py-2 rounded hover:bg-gray-50">Your profile</Link>
                      <Link href="/appointments" className="block px-3 py-2 rounded hover:bg-gray-50">Appointments</Link>
                      <Link href="/admin" className="block px-3 py-2 rounded hover:bg-gray-50">Admin</Link>
                    </div>

                    <div className="p-3 border-t">
                      <button
                        onClick={() => signOut({ callbackUrl: "/" })}
                        className="w-full px-3 py-2 bg-red-600 text-white rounded"
                      >
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              // signed-out
              <div className="flex items-center gap-2">
                <button
                  onClick={() => signIn()}
                  className="px-3 py-2 rounded-md border hover:bg-gray-50"
                >
                  Log in
                </button>
                <Link href="/auth/signup" className="px-3 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700">
                  Sign up
                </Link>
              </div>
            )}
          </nav>
        </div>
      </div>

      <style jsx>{`
        .animate-fade-in {
          animation: fadeIn 160ms ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-6px) scale(.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </header>
  );
}
