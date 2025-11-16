// components/ProfileMenu.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import clsx from "clsx";

/**
 * ProfileMenu
 * - Animated avatar micro-interaction
 * - Animated menu (scale + fade)
 * - Accessible (keyboard support)
 */

export default function ProfileMenu() {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);

  // Close on outside click / Escape
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!containerRef.current) return;
      if (e.target instanceof Node && !containerRef.current.contains(e.target)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
      if ((e.key === "Enter" || e.key === " ") && document.activeElement === toggleRef.current) {
        e.preventDefault();
        setOpen((s) => !s);
      }
    }
    document.addEventListener("click", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  // focus first actionable element when opening
  useEffect(() => {
    if (open) {
      const first = containerRef.current?.querySelector<HTMLButtonElement | HTMLAnchorElement>('button, a, [tabindex="0"]');
      first?.focus();
    }
  }, [open]);

  // avatar initials helper
  const initials = (name?: string | null, email?: string | null) => {
    if (name) return name.split(" ").map(s => s[0]).slice(0,2).join("").toUpperCase();
    if (email) return (email[0] || "U").toUpperCase();
    return "U";
  };

  // small animation classes: when open -> menu appears with scale/opacity/translate
  const menuBase = "origin-top-right absolute right-0 mt-2 w-56 rounded-xl shadow-lg ring-1 ring-black ring-opacity-5 bg-white z-50 transform transition-all duration-200";
  const menuOpenClasses = "opacity-100 scale-100 translate-y-0";
  const menuClosedClasses = "opacity-0 scale-95 -translate-y-1 pointer-events-none";

  return (
    <div className="relative" ref={containerRef}>
      {status === "loading" ? (
        <div className="px-3 py-1 border rounded text-sm">Loading…</div>
      ) : session?.user ? (
        <>
          <button
            ref={toggleRef}
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={() => setOpen(s => !s)}
            className={clsx(
              "flex items-center gap-2 rounded-md p-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-300",
              // avatar interaction
              "transition-transform duration-200 ease-out",
              open ? "scale-105" : "hover:scale-105"
            )}
            style={{ willChange: "transform" }}
          >
            <div
              className={clsx(
                "w-9 h-9 rounded-full flex items-center justify-center font-semibold text-white",
                "bg-gradient-to-br from-indigo-600 to-purple-500",
                "shadow-sm"
              )}
            >
              {initials(session.user.name as any, session.user.email as any)}
            </div>
            {/* small chevron */}
            <svg className={clsx("w-4 h-4 text-gray-600 transition-transform", open ? "rotate-180" : "rotate-0")} viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
          </button>

          <div
            role="menu"
            aria-label="Profile options"
            className={`${menuBase} ${open ? menuOpenClasses : menuClosedClasses}`}
            style={{ transitionProperty: "opacity, transform", transitionTimingFunction: "cubic-bezier(.16,.84,.44,1)" }}
          >
            <div className="py-2">
              <div className="px-4 py-2 border-b text-sm">
                <div className="font-medium">{session.user.name ?? session.user.email}</div>
                <div className="text-xs text-gray-500">{session.user.email}</div>
              </div>

              <a href="/profile" className="block px-4 py-2 text-sm hover:bg-gray-50" role="menuitem" tabIndex={open ? 0 : -1}>Your profile</a>
              <a href="/appointments" className="block px-4 py-2 text-sm hover:bg-gray-50" role="menuitem" tabIndex={open ? 0 : -1}>Appointments</a>

              <div className="mt-2 px-4">
                <button
                  onClick={() => signOut()}
                  className="w-full text-left px-3 py-2 rounded bg-red-600 text-white hover:bg-red-700"
                  role="menuitem"
                  tabIndex={open ? 0 : -1}
                >
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="flex items-center gap-2">
          <button onClick={() => signIn()} className="px-3 py-1 border rounded text-sm">Sign in</button>
        </div>
      )}
    </div>
  );
}
