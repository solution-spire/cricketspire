"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/utils/cn";

export function DashboardShell({ title, subtitle, nav = [], children }) {
  const pathname = usePathname();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">{title}</h1>
        {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
      </div>

      {nav.length > 0 && (
        <nav className="mb-6 flex flex-wrap gap-2 border-b border-border pb-4">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-xl px-4 py-2 text-sm font-medium transition",
                pathname === item.href || pathname.startsWith(item.href + "/")
                  ? "bg-primary text-white"
                  : "bg-card text-muted hover:bg-primary-50 hover:text-primary"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}

      {children}
    </div>
  );
}
