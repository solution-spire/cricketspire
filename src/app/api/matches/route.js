import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import { canManageTournaments, canScore } from "@/lib/permissions";
import Match from "@/models/Match";
import { MATCH_STATUS } from "@/config/constants";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const tournament = searchParams.get("tournament");

    await connectDB();
    const filter = {};
    if (status) filter.status = status;
    if (tournament) filter.tournament = tournament;

    const matches = await Match.find(filter)
      .populate("teamA", "name shortName logo")
      .populate("teamB", "name shortName logo")
      .populate("tournament", "name slug")
      .sort({ scheduledAt: -1 })
      .limit(50)
      .lean();

    return apiSuccess({ matches });
  } catch (err) {
    console.error("List matches:", err);
    return apiError("Failed to load matches", 500);
  }
}

export async function POST(request) {
  try {
    const user = await getAuthUser();
    if (!user || (!canManageTournaments(user) && !canScore(user))) {
      return apiError("Forbidden", 403);
    }

    const body = await request.json();
    if (!body.teamA || !body.teamB) {
      return apiError("Both teams are required");
    }

    await connectDB();
    const match = await Match.create({
      title: body.title || "Match",
      tournament: body.tournamentId,
      teamA: body.teamA,
      teamB: body.teamB,
      venue: body.venue,
      oversLimit: body.oversLimit || 20,
      scheduledAt: body.scheduledAt,
      status: MATCH_STATUS.SCHEDULED,
      scorers: [user.id || user._id],
      socketRoomId: `match:${Date.now()}`,
    });

    return apiSuccess({ match }, 201);
  } catch (err) {
    console.error("Create match:", err);
    return apiError("Failed to create match", 500);
  }
}
