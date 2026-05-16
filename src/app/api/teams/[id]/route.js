import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import Team from "@/models/Team";

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    await connectDB();
    const team = await Team.findById(id)
      .populate("captain", "name email")
      .populate("viceCaptain", "name")
      .populate("squad.player", "displayName rating battingStyle bowlingStyle playerRole")
      .populate("squad.user", "name email")
      .populate("club", "name slug")
      .populate("tournament", "name slug")
      .lean();

    if (!team) return apiError("Team not found", 404);
    return apiSuccess({ team });
  } catch (err) {
    console.error("Get team:", err);
    return apiError("Failed to load team", 500);
  }
}

export async function PATCH(request, { params }) {
  try {
    const user = await getAuthUser();
    if (!user) return apiError("Unauthorized", 401);

    const { id } = await params;
    const body = await request.json();
    await connectDB();

    const team = await Team.findById(id);
    if (!team) return apiError("Team not found", 404);

    if (body.name) team.name = body.name.trim();
    if (body.squad) team.squad = body.squad;
    if (body.captainId) team.captain = body.captainId;
    await team.save();

    return apiSuccess({ team });
  } catch (err) {
    console.error("Update team:", err);
    return apiError("Failed to update team", 500);
  }
}
