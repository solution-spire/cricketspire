import { connectDB } from "@/lib/mongodb";
import { apiError, apiSuccess } from "@/lib/auth";
import Match from "@/models/Match";
import { syncMatchFromBallEvents, getMatchSummary } from "@/services/matchEngine";

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    await connectDB();

    const match = await Match.findById(id)
      .populate("teamA", "name shortName logo squad")
      .populate("teamB", "name shortName logo squad")
      .populate("tournament", "name slug")
      .lean();

    if (!match) return apiError("Match not found", 404);

    const synced = syncMatchFromBallEvents(match);
    const summary = getMatchSummary(
      synced,
      match.teamA?.name,
      match.teamB?.name
    );

    return apiSuccess({ match: synced, summary });
  } catch (err) {
    console.error("Get match:", err);
    return apiError("Failed to load match", 500);
  }
}
