import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import { ROLES } from "@/config/roles";
import Turf from "@/models/Turf";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const city = searchParams.get("city");

    await connectDB();
    const filter = { isActive: true };
    if (city) filter.city = new RegExp(city, "i");

    const turfs = await Turf.find(filter)
      .populate("owner", "name email")
      .sort({ rating: -1 })
      .limit(30)
      .lean();

    return apiSuccess({ turfs });
  } catch (err) {
    console.error("List turfs:", err);
    return apiError("Failed to load turfs", 500);
  }
}

export async function POST(request) {
  try {
    const user = await getAuthUser();
    if (!user || ![ROLES.TURF_OWNER, ROLES.SUPER_ADMIN].includes(user.role)) {
      return apiError("Forbidden", 403);
    }

    const body = await request.json();
    if (!body.name?.trim()) return apiError("Turf name required");

    const slug = body.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");

    await connectDB();
    const turf = await Turf.create({
      name: body.name.trim(),
      slug,
      owner: user.id || user._id,
      description: body.description || "",
      address: body.address || "",
      city: body.city || "",
      pricePerHour: body.pricePerHour || 0,
      pitchType: body.pitchType || "TURF",
      amenities: body.amenities || [],
      slots: body.slots || [],
    });

    return apiSuccess({ turf }, 201);
  } catch (err) {
    console.error("Create turf:", err);
    return apiError("Failed to create turf", 500);
  }
}
