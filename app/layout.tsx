// app/layout.tsx
import "./globals.css";
import React from "react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import NextAuthProvider from "@/components/NextAuthProvider";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import type { Session } from "next-auth";

export const metadata = {
  title: "CuraLink — AI-powered healthcare",
  description: "Find doctors, book appointments and get AI-powered clinical insights.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Attempt to fetch server session for faster hydration on client.
  // This is optional — client will still fetch session if this is null.
  let session: Session | null = null;
  try {
    session = (await getServerSession(authOptions as any)) as Session | null;
  } catch (err) {
    // keep layout resilient if auth isn't configured in dev
    // (do not throw here)
    // eslint-disable-next-line no-console
    console.warn("getServerSession failed in layout:", err);
  }

  return (
    <html lang="en" className="antialiased">
      <body className="min-h-screen bg-gray-50 text-slate-900 selection:bg-indigo-200 selection:text-indigo-900">
        {/* Client-side provider that exposes next-auth session to client components */}
        <NextAuthProvider session={session}>
          <div className="min-h-screen flex flex-col">
            {/* NavBar is sticky and included inside the provider so client components can use useSession */}
            <header className="bg-white/60 backdrop-blur sticky top-0 z-40 shadow-sm">
              <div className="max-w-7xl mx-auto px-4">
                <NavBar />
              </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 flex-1 py-8">
              {children}
            </main>

            {/* <Footer /> */}
          </div>
        </NextAuthProvider>
      </body>
    </html>
  );
}
