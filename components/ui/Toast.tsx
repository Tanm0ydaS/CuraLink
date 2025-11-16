// components/ui/Toast.tsx
"use client";
import React from "react";

type ToastKind = "success" | "error" | "info";
export type Toast = { id: string; kind: ToastKind; message: string };

export function useToasts() {
  const [toasts, setToasts] = React.useState<Toast[]>([]);
  function push(t: Omit<Toast, "id">) {
    const id = Math.random().toString(36).slice(2, 9);
    setToasts((s) => [...s, { id, ...t }]);
    setTimeout(() => setToasts((s) => s.filter((x) => x.id !== id)), 5000);
  }
  return { toasts, push, clear: () => setToasts([]) };
}

export function ToastList({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="fixed right-4 bottom-4 flex flex-col gap-3 z-50">
      {toasts.map((t) => (
        <div key={t.id} className={`p-3 rounded-md shadow ${t.kind === "success" ? "bg-green-50 text-green-800" : t.kind === "error" ? "bg-red-50 text-red-800" : "bg-gray-50 text-gray-800"}`}>
          {t.message}
        </div>
      ))}
    </div>
  );
}
