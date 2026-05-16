import { connectDB } from "@/lib/mongodb";
import { apiError, apiSuccess } from "@/lib/auth";
import Turf from "@/models/Turf";
import Booking from "@/models/Booking";

export async function GET(request, { params }) {
  try {
    const { slug } = await params;
    await connectDB();

    const turf = await Turf.findOne({ slug, isActive: true })
      .populate("owner", "name email phone")
      .lean();

    if (!turf) return apiError("Turf not found", 404);

    const upcomingBookings = await Booking.find({
      turf: turf._id,
      status: { $in: ["PENDING", "CONFIRMED"] },
      date: { $gte: new Date() },
    })
      .select("date startTime endTime status")
      .limit(20)
      .lean();

    return apiSuccess({ turf, upcomingBookings });
  } catch (err) {
    console.error("Get turf:", err);
    return apiError("Failed to load turf", 500);
  }
}
