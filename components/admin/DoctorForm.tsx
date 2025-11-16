// components/admin/DoctorForm.tsx
"use client";
import React from "react";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Button from "../ui/Button";

export default function DoctorForm({ initial = null, onClose = () => {}, onSaved = () => {} }: any) {
  const [name, setName] = React.useState(initial?.name || "");
  const [email, setEmail] = React.useState(initial?.email || "");
  const [bio, setBio] = React.useState(initial?.profile?.bio || "");
  const [saving, setSaving] = React.useState(false);

  async function save() {
    setSaving(true);
    try {
      if (initial) {
        await fetch(`/api/admin/doctors/${initial._id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, profile: { bio } }) });
      } else {
        await fetch(`/api/admin/doctors`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, profile: { bio }, role: "doctor" }) });
      }
      onSaved();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={true} onClose={onClose} title={initial ? "Edit doctor" : "Add doctor"} size="sm">
      <div className="space-y-3">
        <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
          <textarea className="w-full p-2 border rounded" value={bio} onChange={(e) => setBio(e.target.value)} rows={4} />
        </div>

        <div className="flex gap-2 justify-end">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={save} disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
        </div>
      </div>
    </Modal>
  );
}
