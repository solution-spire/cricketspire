import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import Club from "@/models/Club";
import { startOfWeek } from "date-fns";

export async function POST(request, { params }) {
  try {
    const user = await getAuthUser();
    if (!user) return apiError("Unauthorized", 401);

    const { slug } = await params;
    await connectDB();
    const club = await Club.findOne({ slug });
    if (!club) return apiError("Club not found", 404);

    const uid = user.id || user._id?.toString();
    const member = club.members.find((m) => m.user.toString() === uid);
    if (!member) return apiError("Not a club member", 403);

    const weekStart = startOfWeek(new Date(), { weekStartsOn: 0 });
    const already = member.weeklyCheckIns?.some(
      (c) => new Date(c.weekStart).getTime() === weekStart.getTime()
    );
    if (already) return apiError("Already checked in this week", 400);

    member.weeklyCheckIns = member.weeklyCheckIns || [];
    member.weeklyCheckIns.push({ weekStart, checkedInAt: new Date() });
    await club.save();

    return apiSuccess({ message: "Checked in successfully" });
  } catch (err) {
    console.error("Check-in:", err);
    return apiError("Check-in failed", 500);
  }
}
