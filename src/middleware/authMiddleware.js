import { getAuthUser } from "@/lib/auth";
import { hasMinimumRole } from "@/config/roles";

export async function requireUser() {
  const user = await getAuthUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}

export async function requireRole(minimumRole) {
  const user = await requireUser();
  if (!hasMinimumRole(user.role, minimumRole)) {
    throw new Error("FORBIDDEN");
  }
  return user;
}
