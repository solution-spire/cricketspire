import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) {
      return apiError("Unauthorized", 401);
    }
    return apiSuccess({ user });
  } catch (err) {
    console.error("Me error:", err);
    return apiError("Failed to fetch user", 500);
  }
}
