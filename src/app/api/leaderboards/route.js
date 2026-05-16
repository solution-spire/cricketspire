import { connectDB } from "@/lib/mongodb";
import { apiError, apiSuccess } from "@/lib/auth";
import Leaderboard from "@/models/Leaderboard";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "GLOBAL";

    await connectDB();
    const board = await Leaderboard.findOne({ type, season: "2026" })
      .populate("entries.player", "displayName rating stats")
      .lean();

    return apiSuccess({ leaderboard: board });
  } catch (err) {
    console.error("Leaderboard:", err);
    return apiError("Failed to load leaderboard", 500);
  }
}
