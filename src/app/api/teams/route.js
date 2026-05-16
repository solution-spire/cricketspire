import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import Team from "@/models/Team";
import Club from "@/models/Club";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const club = searchParams.get("club");
    const tournament = searchParams.get("tournament");

    await connectDB();
    const filter = {};
    if (club) filter.club = club;
    if (tournament) filter.tournament = tournament;

    const teams = await Team.find(filter)
      .populate("captain", "name")
      .populate("club", "name slug")
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return apiSuccess({ teams });
  } catch (err) {
    console.error("List teams:", err);
    return apiError("Failed to load teams", 500);
  }
}

export async function POST(request) {
  try {
    const user = await getAuthUser();
    if (!user) return apiError("Unauthorized", 401);

    const body = await request.json();
    if (!body.name?.trim()) return apiError("Team name required");

    await connectDB();
    const team = await Team.create({
      name: body.name.trim(),
      shortName: body.shortName?.slice(0, 4),
      logo: body.logo || "",
      club: body.clubId || undefined,
      tournament: body.tournamentId || undefined,
      captain: body.captainId || user.id || user._id,
      squad: body.squad || [],
    });

    if (body.clubId) {
      await Club.findByIdAndUpdate(body.clubId, {
        $addToSet: { teams: team._id },
      });
    }

    const populated = await Team.findById(team._id)
      .populate("club", "name slug")
      .lean();

    return apiSuccess({ team: populated || team }, 201);
  } catch (err) {
    console.error("Create team:", err);
    return apiError("Failed to create team", 500);
  }
}
