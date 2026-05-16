import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import Club from "@/models/Club";

export async function POST(request, { params }) {
  try {
    const user = await getAuthUser();
    if (!user) return apiError("Unauthorized", 401);

    const { slug } = await params;
    await connectDB();
    const club = await Club.findOne({ slug });
    if (!club) return apiError("Club not found", 404);

    const uid = user.id || user._id?.toString();
    if (club.members.some((m) => m.user.toString() === uid)) {
      return apiError("Already a member", 400);
    }

    club.members.push({ user: uid, role: "MEMBER" });
    await club.save();

    return apiSuccess({ message: "Joined club" });
  } catch (err) {
    console.error("Join club:", err);
    return apiError("Failed to join club", 500);
  }
}
