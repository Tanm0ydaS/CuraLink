// components/admin/ConfirmModal.tsx
"use client";
import React from "react";
import Modal from "../ui/Modal";
import Button from "../ui/Button";

export default function ConfirmModal({ open, onClose, title, description, onConfirm }: any) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <div>
        <p className="text-sm text-gray-600 mb-4">{description}</p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="danger" onClick={() => { onConfirm(); onClose(); }}>Confirm</Button>
        </div>
      </div>
    </Modal>
  );
}
