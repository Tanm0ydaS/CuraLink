// components/ui/Button.tsx
"use client";
import React from "react";
import clsx from "clsx";

type Variant = "primary" | "ghost" | "danger" | "outline";
type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  children?: React.ReactNode;
};

const base = "inline-flex items-center justify-center rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-offset-2";

const variantMap: Record<Variant, string> = {
  primary: "bg-indigo-600 text-white px-4 py-2 hover:bg-indigo-700 focus:ring-indigo-500",
  ghost: "bg-white text-indigo-600 px-3 py-2 border hover:bg-indigo-50",
  danger: "bg-red-600 text-white px-4 py-2 hover:bg-red-700 focus:ring-red-500",
  outline: "bg-transparent border px-3 py-2 text-gray-800 hover:bg-gray-50"
};

export default function Button({ variant = "primary", className, children, ...rest }: Props) {
  return (
    <button className={clsx(base, variantMap[variant], className)} {...rest}>
      {children}
    </button>
  );
}
