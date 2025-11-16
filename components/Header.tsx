"use client";
import Link from "next/link";

export default function Header() {
  return (
    <header className="bg-white shadow">
      <div className="container flex items-center justify-between py-4">
        <Link href="/" className="text-2xl font-bold">CuraLink</Link>
        <nav className="space-x-4">
          <Link href="/doctors" className="text-sm">Doctors</Link>
          <Link href="/appointments" className="text-sm">Appointments</Link>
          <Link href="/dashboard" className="text-sm">Admin</Link>
        </nav>
      </div>
    </header>
  );
}
