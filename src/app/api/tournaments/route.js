import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import { canManageTournaments } from "@/lib/permissions";
import Tournament from "@/models/Tournament";
import { TOURNAMENT_FORMATS } from "@/config/constants";

export async function GET() {
  try {
    await connectDB();
    const tournaments = await Tournament.find({ status: { $ne: "DRAFT" } })
      .select("name slug format status startDate venue pointsTable")
      .populate("teams", "name shortName logo")
      .sort({ startDate: -1 })
      .limit(30)
      .lean();
    return apiSuccess({ tournaments });
  } catch (err) {
    console.error("List tournaments:", err);
    return apiError("Failed to load tournaments", 500);
  }
}

export async function POST(request) {
  try {
    const user = await getAuthUser();
    if (!canManageTournaments(user)) return apiError("Forbidden", 403);

    const body = await request.json();
    if (!body.name?.trim()) return apiError("Tournament name required");

    const slug = body.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    await connectDB();
    const existing = await Tournament.findOne({ slug });
    if (existing) return apiError("Slug already exists", 409);

    const tournament = await Tournament.create({
      name: body.name.trim(),
      slug: body.slug || slug,
      description: body.description || "",
      format: body.format || TOURNAMENT_FORMATS.LEAGUE,
      organizer: user.id || user._id,
      teams: body.teamIds || [],
      pointsTable: (body.teamIds || []).map((teamId, i) => ({
        team: teamId,
        group: i % 2 === 0 ? "A" : "B",
      })),
      settings: {
        oversPerInnings: body.oversPerInnings || 20,
      },
      venue: body.venue,
      startDate: body.startDate,
      status: "UPCOMING",
    });

    return apiSuccess({ tournament }, 201);
  } catch (err) {
    console.error("Create tournament:", err);
    return apiError("Failed to create tournament", 500);
  }
}
