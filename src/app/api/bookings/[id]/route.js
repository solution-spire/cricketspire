import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import { ROLES } from "@/config/roles";
import Booking from "@/models/Booking";
import Turf from "@/models/Turf";

export async function PATCH(request, { params }) {
  try {
    const user = await getAuthUser();
    if (!user) return apiError("Unauthorized", 401);

    const { id } = await params;
    const { status } = await request.json();

    await connectDB();
    const booking = await Booking.findById(id).populate("turf");
    if (!booking) return apiError("Booking not found", 404);

    const uid = user.id || user._id?.toString();
    const isOwner =
      user.role === ROLES.SUPER_ADMIN ||
      (user.role === ROLES.TURF_OWNER &&
        booking.turf?.owner?.toString() === uid);

    if (!isOwner && booking.user.toString() !== uid) {
      return apiError("Forbidden", 403);
    }

    if (status === "CANCELLED" || isOwner) {
      booking.status = status;
      await booking.save();
    }

    return apiSuccess({ booking });
  } catch (err) {
    console.error("Update booking:", err);
    return apiError("Failed to update booking", 500);
  }
}
