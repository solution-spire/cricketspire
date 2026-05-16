import { apiSuccess, clearAuthCookie } from "@/lib/auth";

export async function POST() {
  const response = apiSuccess({ message: "Logged out" });
  clearAuthCookie(response);
  return response;
}
