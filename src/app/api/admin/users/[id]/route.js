import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import { isAdmin } from "@/lib/permissions";
import { ROLES } from "@/config/roles";
import User from "@/models/User";

export async function PATCH(request, { params }) {
  try {
    const admin = await getAuthUser();
    if (!isAdmin(admin)) return apiError("Forbidden", 403);

    const { id } = await params;
    const body = await request.json();

    if (body.role && !Object.values(ROLES).includes(body.role)) {
      return apiError("Invalid role");
    }

    await connectDB();
    const user = await User.findByIdAndUpdate(
      id,
      {
        role: body.role,
        isActive: body.isActive,
      },
      { new: true }
    ).select("-password");

    if (!user) return apiError("User not found", 404);
    return apiSuccess({ user });
  } catch (err) {
    console.error("Update user role:", err);
    return apiError("Failed to update user", 500);
  }
}
