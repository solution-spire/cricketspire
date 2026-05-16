import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import { canScore } from "@/lib/permissions";
import Match from "@/models/Match";
import { MATCH_STATUS } from "@/config/constants";

export async function POST(request, { params }) {
  try {
    const user = await getAuthUser();
    if (!canScore(user)) return apiError("Forbidden", 403);

    const { id } = await params;
    const { winnerTeamId, decision } = await request.json();

    if (!winnerTeamId || !["BAT", "BOWL"].includes(decision)) {
      return apiError("winnerTeamId and decision (BAT/BOWL) required");
    }

    await connectDB();
    const match = await Match.findById(id);
    if (!match) return apiError("Match not found", 404);

    match.toss = { winnerTeamId, decision };
    if (match.status === MATCH_STATUS.SCHEDULED) {
      match.status = MATCH_STATUS.TOSS;
    }
    await match.save();

    return apiSuccess({ match });
  } catch (err) {
    console.error("Toss:", err);
    return apiError("Failed to record toss", 500);
  }
}
