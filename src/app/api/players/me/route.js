import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import PlayerProfile from "@/models/PlayerProfile";

export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) return apiError("Unauthorized", 401);

    await connectDB();
    let profile = await PlayerProfile.findOne({ user: user.id || user._id })
      .lean();

    if (!profile) {
      profile = await PlayerProfile.create({
        user: user.id || user._id,
        displayName: user.name,
      });
      profile = profile.toObject();
    }

    return apiSuccess({ profile });
  } catch (err) {
    console.error("Player me:", err);
    return apiError("Failed to load profile", 500);
  }
}

export async function PATCH(request) {
  try {
    const user = await getAuthUser();
    if (!user) return apiError("Unauthorized", 401);

    const body = await request.json();
    await connectDB();

    const profile = await PlayerProfile.findOneAndUpdate(
      { user: user.id || user._id },
      {
        displayName: body.displayName,
        battingStyle: body.battingStyle,
        bowlingStyle: body.bowlingStyle,
        playerRole: body.playerRole,
      },
      { new: true, runValidators: true }
    ).lean();

    return apiSuccess({ profile });
  } catch (err) {
    console.error("Update player:", err);
    return apiError("Failed to update profile", 500);
  }
}
