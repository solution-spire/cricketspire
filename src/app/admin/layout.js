"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/context/AuthProvider";
import { ROLES } from "@/config/roles";

export default function AdminLayout({ children }) {
  const { user, isLoading } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user && user.role !== ROLES.SUPER_ADMIN) {
      router.replace("/dashboard");
    }
  }, [user, isLoading, router]);

  if (isLoading) return <p className="p-8 text-center text-muted">Loading…</p>;
  if (!user || user.role !== ROLES.SUPER_ADMIN) return null;

  return children;
}
