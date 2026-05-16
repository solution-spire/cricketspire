import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import { canScore } from "@/lib/permissions";
import Match from "@/models/Match";
import { startMatch } from "@/services/matchEngine";

export async function POST(request, { params }) {
  try {
    const user = await getAuthUser();
    if (!canScore(user)) return apiError("Forbidden", 403);

    const { id } = await params;
    const body = await request.json();

    await connectDB();
    const match = await Match.findById(id);
    if (!match) return apiError("Match not found", 404);

    const plain = match.toObject();
    const updated = startMatch(plain, {
      battingTeamId: body.battingTeamId,
      bowlingTeamId: body.bowlingTeamId,
      strikerId: body.strikerId,
      nonStrikerId: body.nonStrikerId,
      bowlerId: body.bowlerId,
      playingXI: body.playingXI || [],
      bench: body.bench || [],
    });

    match.status = updated.status;
    match.innings = updated.innings;
    match.currentInningsIndex = updated.currentInningsIndex;
    match.ballEvents = updated.ballEvents || [];
    await match.save();

    return apiSuccess({ match });
  } catch (err) {
    console.error("Start match:", err);
    return apiError("Failed to start match", 500);
  }
}
