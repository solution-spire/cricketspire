import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import { isAdmin } from "@/lib/permissions";
import User from "@/models/User";
import Club from "@/models/Club";
import Match from "@/models/Match";
import Tournament from "@/models/Tournament";
import Turf from "@/models/Turf";
import Booking from "@/models/Booking";

export async function GET() {
  try {
    const user = await getAuthUser();
    if (!isAdmin(user)) return apiError("Forbidden", 403);

    await connectDB();
    const [users, clubs, matches, tournaments, turfs, bookings, liveMatches] =
      await Promise.all([
        User.countDocuments(),
        Club.countDocuments(),
        Match.countDocuments(),
        Tournament.countDocuments(),
        Turf.countDocuments(),
        Booking.countDocuments(),
        Match.countDocuments({ status: "LIVE" }),
      ]);

    return apiSuccess({
      stats: { users, clubs, matches, tournaments, turfs, bookings, liveMatches },
    });
  } catch (err) {
    console.error("Admin stats:", err);
    return apiError("Failed to load stats", 500);
  }
}
