// components/admin/AdminSidebar.tsx
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/doctors", label: "Doctors" },
  { href: "/admin/appointments", label: "Appointments" },
  { href: "/admin/analytics", label: "Analytics" },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  return (
    <nav className="sticky top-6">
      <div className="mb-6">
        <div className="text-2xl font-bold">Admin</div>
        <div className="text-sm text-gray-500">Manage your site</div>
      </div>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className={`block px-4 py-2 rounded ${pathname === l.href ? "bg-indigo-600 text-white" : "hover:bg-gray-100"}`}
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
