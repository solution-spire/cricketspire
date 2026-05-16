import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import { ROLES } from "@/config/roles";
import Booking from "@/models/Booking";
import Turf from "@/models/Turf";

export async function GET(request) {
  try {
    const user = await getAuthUser();
    if (!user) return apiError("Unauthorized", 401);

    const { searchParams } = new URL(request.url);
    const turfId = searchParams.get("turf");

    await connectDB();
    const filter = {};

    if (user.role === ROLES.TURF_OWNER) {
      const turfs = await Turf.find({ owner: user.id || user._id }).select("_id");
      filter.turf = { $in: turfs.map((t) => t._id) };
    } else if (user.role !== ROLES.SUPER_ADMIN) {
      filter.user = user.id || user._id;
    }

    if (turfId) filter.turf = turfId;

    const bookings = await Booking.find(filter)
      .populate("turf", "name slug city")
      .populate("user", "name email")
      .sort({ date: -1 })
      .limit(50)
      .lean();

    return apiSuccess({ bookings });
  } catch (err) {
    console.error("List bookings:", err);
    return apiError("Failed to load bookings", 500);
  }
}

export async function POST(request) {
  try {
    const user = await getAuthUser();
    if (!user) return apiError("Unauthorized", 401);

    const body = await request.json();
    const { turfId, date, startTime, endTime, notes } = body;
    if (!turfId || !date || !startTime || !endTime) {
      return apiError("Turf, date and time slot required");
    }

    await connectDB();
    const turf = await Turf.findById(turfId);
    if (!turf) return apiError("Turf not found", 404);

    const conflict = await Booking.findOne({
      turf: turfId,
      date: new Date(date),
      startTime,
      status: { $in: ["PENDING", "CONFIRMED"] },
    });
    if (conflict) return apiError("Slot already booked", 409);

    const booking = await Booking.create({
      turf: turfId,
      user: user.id || user._id,
      date: new Date(date),
      startTime,
      endTime,
      totalAmount: body.totalAmount ?? turf.pricePerHour,
      notes,
      status: "PENDING",
    });

    return apiSuccess({ booking }, 201);
  } catch (err) {
    console.error("Create booking:", err);
    return apiError("Failed to create booking", 500);
  }
}
