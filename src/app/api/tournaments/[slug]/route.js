import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import { canManageTournaments } from "@/lib/permissions";
import Tournament from "@/models/Tournament";
import Match from "@/models/Match";
import { sortPointsTable } from "@/services/tournamentEngine";

export async function GET(request, { params }) {
  try {
    const { slug } = await params;
    await connectDB();

    const tournament = await Tournament.findOne({ slug })
      .populate("teams", "name shortName logo stats")
      .populate("organizer", "name email")
      .lean();

    if (!tournament) return apiError("Tournament not found", 404);

    const matches = await Match.find({ tournament: tournament._id })
      .populate("teamA", "name shortName")
      .populate("teamB", "name shortName")
      .sort({ scheduledAt: 1 })
      .lean();

    const pointsTable = sortPointsTable(tournament.pointsTable || []);

    return apiSuccess({ tournament: { ...tournament, pointsTable }, matches });
  } catch (err) {
    console.error("Get tournament:", err);
    return apiError("Failed to load tournament", 500);
  }
}

export async function PATCH(request, { params }) {
  try {
    const user = await getAuthUser();
    if (!canManageTournaments(user)) return apiError("Forbidden", 403);

    const { slug } = await params;
    const body = await request.json();
    await connectDB();

    const tournament = await Tournament.findOneAndUpdate(
      { slug },
      {
        name: body.name,
        status: body.status,
        venue: body.venue,
        startDate: body.startDate,
        endDate: body.endDate,
      },
      { new: true }
    );

    if (!tournament) return apiError("Tournament not found", 404);
    return apiSuccess({ tournament });
  } catch (err) {
    console.error("Update tournament:", err);
    return apiError("Failed to update tournament", 500);
  }
}
