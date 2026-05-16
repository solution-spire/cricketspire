import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import User from "@/models/User";
import PlayerProfile from "@/models/PlayerProfile";

export async function GET(request) {
  try {
    const user = await getAuthUser();
    if (!user) return apiError("Unauthorized", 401);

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim();
    const clubId = searchParams.get("clubId");
    const limit = Math.min(Number(searchParams.get("limit")) || 20, 30);

    if (!q || q.length < 2) {
      return apiSuccess({ users: [], message: "Type at least 2 characters" });
    }

    await connectDB();

    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");

    let userIdsFilter = null;
    if (clubId) {
      const Club = (await import("@/models/Club")).default;
      const club = await Club.findById(clubId).select("members").lean();
      if (club?.members?.length) {
        userIdsFilter = club.members.map((m) => m.user);
      }
    }

    const filter = {
      isActive: true,
      $or: [{ name: regex }, { email: regex }],
    };
    if (userIdsFilter?.length) {
      filter._id = { $in: userIdsFilter };
    }

    const users = await User.find(filter)
      .select("name email avatar role playerProfile")
      .limit(limit)
      .lean();

    const profiles = await PlayerProfile.find({
      user: { $in: users.map((u) => u._id) },
    }).lean();

    const profileByUser = Object.fromEntries(
      profiles.map((p) => [p.user.toString(), p])
    );

    const results = users.map((u) => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      avatar: u.avatar,
      role: u.role,
      playerProfileId: profileByUser[u._id.toString()]?._id?.toString() || null,
      displayName: profileByUser[u._id.toString()]?.displayName || u.name,
      rating: profileByUser[u._id.toString()]?.rating ?? 50,
      playerRole: profileByUser[u._id.toString()]?.playerRole,
    }));

    return apiSuccess({ users: results });
  } catch (err) {
    console.error("User search:", err);
    return apiError("Search failed", 500);
  }
}
