// components/admin/DoctorAdminList.tsx
"use client";
import React from "react";
import DoctorForm from "./DoctorForm";
import ConfirmModal from "./ConfirmModal";

export default function DoctorAdminList({ initialDoctors = [] }: { initialDoctors: any[] }) {
  const [doctors, setDoctors] = React.useState(initialDoctors);
  const [editing, setEditing] = React.useState<any | null>(null);
  const [openAdd, setOpenAdd] = React.useState(false);
  const [toDelete, setToDelete] = React.useState<any | null>(null);

  async function refresh() {
    const res = await fetch("/api/admin/doctors");
    const data = await res.json();
    if (res.ok) setDoctors(data.doctors);
  }

  React.useEffect(() => { setDoctors(initialDoctors); }, [initialDoctors]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium">Doctors</h2>
        <div>
          <button onClick={() => setOpenAdd(true)} className="px-3 py-2 bg-indigo-600 text-white rounded">Add doctor</button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {doctors.map((d) => (
          <div key={String(d._id)} className="p-3 bg-white rounded shadow flex items-center justify-between">
            <div>
              <div className="font-medium">{d.name}</div>
              <div className="text-xs text-gray-500">{d.email || d.profile?.email}</div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setEditing(d)} className="px-3 py-1 border rounded">Edit</button>
              <button onClick={() => setToDelete(d)} className="px-3 py-1 border rounded text-red-600">Delete</button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit modal */}
      {openAdd && (
        <DoctorForm
          onClose={() => { setOpenAdd(false); refresh(); }}
          onSaved={() => { setOpenAdd(false); refresh(); }}
        />
      )}

      {editing && (
        <DoctorForm
          initial={editing}
          onClose={() => { setEditing(null); refresh(); }}
          onSaved={() => { setEditing(null); refresh(); }}
        />
      )}

      <ConfirmModal
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete doctor"
        description={`Delete ${toDelete?.name || "this doctor"}? This action cannot be undone.`}
        onConfirm={async () => {
          await fetch(`/api/admin/doctors/${toDelete._id}`, { method: "DELETE" });
          setToDelete(null);
          refresh();
        }}
      />
    </div>
  );
}
