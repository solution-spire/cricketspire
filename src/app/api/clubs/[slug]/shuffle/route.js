import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import { canManageClub } from "@/lib/permissions";
import Club from "@/models/Club";
import PlayerProfile from "@/models/PlayerProfile";
import { autoShuffleCheckedIn } from "@/services/shuffleEngine";

export async function POST(request, { params }) {
  try {
    const user = await getAuthUser();
    if (!user) return apiError("Unauthorized", 401);

    const { slug } = await params;
    const body = await request.json().catch(() => ({}));
    const teamCount = body.teamCount || 2;

    await connectDB();
    const club = await Club.findOne({ slug }).populate(
      "members.user",
      "name"
    );
    if (!club) return apiError("Club not found", 404);
    if (!canManageClub(user, club)) return apiError("Forbidden", 403);

    const membersWithProfiles = await Promise.all(
      club.members.map(async (m) => {
        const profile = await PlayerProfile.findOne({ user: m.user._id }).lean();
        return {
          userId: m.user._id,
          name: m.user.name,
          rating: profile?.rating ?? m.internalRating ?? 50,
          internalRating: m.internalRating,
          checkedIn: (m.weeklyCheckIns || []).some((c) => {
            const d = new Date(c.checkedInAt);
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            return d >= weekAgo;
          }),
        };
      })
    );

    const toShuffle = body.useAll
      ? membersWithProfiles
      : membersWithProfiles.filter((m) => m.checkedIn);

    if (toShuffle.length < teamCount) {
      return apiError("Need more checked-in players", 400);
    }

    const result = autoShuffleCheckedIn(
      toShuffle.map((m) => ({ ...m, weeklyCheckIns: m.checkedIn ? [{ checkedInAt: new Date() }] : [] })),
      teamCount
    );

    return apiSuccess({ teams: result.teams, balanced: result.balanced, message: result.message });
  } catch (err) {
    console.error("Shuffle:", err);
    return apiError("Shuffle failed", 500);
  }
}
