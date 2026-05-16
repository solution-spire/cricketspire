import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import { isAdmin } from "@/lib/permissions";
import User from "@/models/User";

export async function GET() {
  try {
    const user = await getAuthUser();
    if (!isAdmin(user)) return apiError("Forbidden", 403);

    await connectDB();
    const users = await User.find()
      .select("name email role isActive createdAt lastLoginAt")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return apiSuccess({ users });
  } catch (err) {
    console.error("Admin users:", err);
    return apiError("Failed to load users", 500);
  }
}
