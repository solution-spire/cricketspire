"use client";

import { cn } from "@/utils/cn";

const variants = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  outline: "btn-outline",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-muted hover:bg-primary-50 hover:text-primary",
};

export function Button({
  children,
  variant = "primary",
  className,
  loading,
  disabled,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(variants[variant], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? "Please wait…" : children}
    </button>
  );
}

export default Button;
