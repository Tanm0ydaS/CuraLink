// components/ui/Modal.tsx
"use client";
import React, { useEffect } from "react";

type Props = {
  open: boolean;
  onClose(): void;
  title?: string;
  children?: React.ReactNode;
  size?: "sm" | "md" | "lg";
};

export default function Modal({ open, onClose, title, children, size = "md" }: Props) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const sizeMap: Record<typeof size, string> = {
    sm: "max-w-xl",
    md: "max-w-2xl",
    lg: "max-w-4xl",
  };

  return (
    <div
      aria-modal="true"
      role="dialog"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onMouseDown={onClose}
    >
      <div className="fixed inset-0 bg-black/40" />
      <div className={`relative w-full ${sizeMap[size]} bg-white rounded-xl shadow-lg z-10`} onMouseDown={(e) => e.stopPropagation()}>
        <div className="px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">{title}</h3>
            <button aria-label="Close" onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
          </div>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
