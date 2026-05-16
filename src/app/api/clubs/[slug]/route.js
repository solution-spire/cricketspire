import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import { canManageClub } from "@/lib/permissions";
import Club from "@/models/Club";

export async function GET(request, { params }) {
  try {
    const { slug } = await params;
    await connectDB();

    const club = await Club.findOne({ slug })
      .populate("members.user", "name email avatar")
      .populate("captains", "name email")
      .populate("teams", "name shortName logo stats")
      .populate("rankings.player", "displayName rating stats")
      .lean();

    if (!club) return apiError("Club not found", 404);
    return apiSuccess({ club });
  } catch (err) {
    console.error("Get club:", err);
    return apiError("Failed to load club", 500);
  }
}

export async function PATCH(request, { params }) {
  try {
    const user = await getAuthUser();
    if (!user) return apiError("Unauthorized", 401);

    const { slug } = await params;
    await connectDB();
    const club = await Club.findOne({ slug });
    if (!club) return apiError("Club not found", 404);
    if (!canManageClub(user, club)) return apiError("Forbidden", 403);

    const body = await request.json();
    if (body.name) club.name = body.name.trim();
    if (body.description != null) club.description = body.description;
    if (body.city != null) club.city = body.city;
    await club.save();

    return apiSuccess({ club });
  } catch (err) {
    console.error("Update club:", err);
    return apiError("Failed to update club", 500);
  }
}
