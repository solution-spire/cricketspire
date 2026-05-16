"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/context/AuthProvider";
import { ROLES } from "@/config/roles";

export default function TurfOwnerLayout({ children }) {
  const { user, isLoading } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (
      !isLoading &&
      user &&
      ![ROLES.TURF_OWNER, ROLES.SUPER_ADMIN].includes(user.role)
    ) {
      router.replace("/dashboard");
    }
  }, [user, isLoading, router]);

  if (isLoading) return <p className="p-8 text-center text-muted">Loading…</p>;
  if (!user || ![ROLES.TURF_OWNER, ROLES.SUPER_ADMIN].includes(user.role)) {
    return null;
  }

  return children;
}
