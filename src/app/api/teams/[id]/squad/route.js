import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import Team from "@/models/Team";
import User from "@/models/User";
import PlayerProfile from "@/models/PlayerProfile";

async function ensurePlayerProfile(userId) {
  let profile = await PlayerProfile.findOne({ user: userId });
  if (profile) return profile;

  const user = await User.findById(userId).select("name");
  profile = await PlayerProfile.create({
    user: userId,
    displayName: user?.name || "Player",
  });
  return profile;
}

export async function POST(request, { params }) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) return apiError("Unauthorized", 401);

    const { id } = await params;
    const body = await request.json();
    const { userId, isBench, jerseyNumber, isCaptain } = body;

    if (!userId) return apiError("userId is required");

    await connectDB();
    const team = await Team.findById(id);
    if (!team) return apiError("Team not found", 404);

    const already = team.squad.some((s) => s.user?.toString() === userId);
    if (already) return apiError("Player already in squad", 409);

    const profile = await ensurePlayerProfile(userId);

    if (isCaptain) {
      team.squad.forEach((s) => {
        s.isCaptain = false;
      });
      team.captain = userId;
    }

    team.squad.push({
      player: profile._id,
      user: userId,
      jerseyNumber: jerseyNumber || undefined,
      isCaptain: !!isCaptain,
      isBench: !!isBench,
      isImpactPlayer: false,
    });

    await team.save();

    const updated = await Team.findById(id)
      .populate("squad.player", "displayName rating playerRole")
      .populate("squad.user", "name email")
      .lean();

    return apiSuccess({ team: updated });
  } catch (err) {
    console.error("Add to squad:", err);
    return apiError("Failed to add player", 500);
  }
}

export async function DELETE(request, { params }) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) return apiError("Unauthorized", 401);

    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) return apiError("userId is required");

    await connectDB();
    const team = await Team.findById(id);
    if (!team) return apiError("Team not found", 404);

    team.squad = team.squad.filter((s) => s.user?.toString() !== userId);
    await team.save();

    const updated = await Team.findById(id)
      .populate("squad.player", "displayName rating playerRole")
      .populate("squad.user", "name email")
      .lean();

    return apiSuccess({ team: updated });
  } catch (err) {
    console.error("Remove from squad:", err);
    return apiError("Failed to remove player", 500);
  }
}
