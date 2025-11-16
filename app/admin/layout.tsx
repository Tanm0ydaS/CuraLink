// app/admin/layout.tsx
import React from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";

export const metadata = { title: "Admin — CuraLink" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-6 grid grid-cols-12 gap-6">
        <aside className="col-span-12 md:col-span-3">
          <AdminSidebar />
        </aside>
        <section className="col-span-12 md:col-span-9">
          <div className="bg-white rounded-lg shadow p-6">{children}</div>
        </section>
      </div>
    </div>
  );
}
