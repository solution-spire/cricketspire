import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import Match from "@/models/Match";
import { addBallEvent, undoLastBallEvent } from "@/services/scoringEngine";
import { syncMatchFromBallEvents } from "@/services/matchEngine";
import { SCORER_ROLES } from "@/config/roles";
import { createSocketPayload, SOCKET_EVENTS } from "@/lib/socket";

async function authorizeScorer(user) {
  if (!user) return false;
  return SCORER_ROLES.includes(user.role);
}

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    await connectDB();
    const match = await Match.findById(id)
      .populate("teamA", "name shortName logo")
      .populate("teamB", "name shortName logo")
      .lean();

    if (!match) return apiError("Match not found", 404);
    return apiSuccess({ match });
  } catch (err) {
    console.error("Get match score:", err);
    return apiError("Failed to load match", 500);
  }
}

export async function POST(request, { params }) {
  try {
    const user = await getAuthUser();
    if (!(await authorizeScorer(user))) {
      return apiError("Forbidden — scorer role required", 403);
    }

    const { id } = await params;
    const body = await request.json();
    const { action, event, playerNames } = body;

    await connectDB();
    const match = await Match.findById(id);
    if (!match) return apiError("Match not found", 404);

    const idx = match.currentInningsIndex ?? 0;
    const innings = match.innings[idx];
    const target =
      idx === 1 && match.innings[0]
        ? (match.innings[0].totalRuns || 0) + 1
        : innings?.target;

    const config = {
      inningsIndex: idx,
      oversLimit: match.oversLimit,
      target,
      playerNames: playerNames || {},
    };

    let result;

    if (action === "undo") {
      result = undoLastBallEvent(match.ballEvents, config);
    } else {
      result = addBallEvent(match.ballEvents, event, config);
    }

    if (!result.success) {
      return apiError(result.errors?.join(", ") || result.message || "Failed", 400);
    }

    match.ballEvents = result.ballEvents;
    const plain = match.toObject();
    const synced = syncMatchFromBallEvents(plain, playerNames || {});
    match.innings = synced.innings;
    match.status = synced.status === "COMPLETED" ? synced.status : match.status;
    if (synced.result) match.result = synced.result;

    await match.save();

    const socketPayload = createSocketPayload(
      id,
      action === "undo" ? SOCKET_EVENTS.UNDO : SOCKET_EVENTS.BALL_EVENT,
      { ballEvents: match.ballEvents, innings: match.innings[idx] }
    );

    return apiSuccess({
      match: match.toObject(),
      state: result.state,
      socket: socketPayload,
    });
  } catch (err) {
    console.error("Score update:", err);
    return apiError("Scoring update failed", 500);
  }
}
