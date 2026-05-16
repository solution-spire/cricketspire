import { connectDB } from "@/lib/mongodb";
import { getAuthUser, apiError, apiSuccess } from "@/lib/auth";
import Club from "@/models/Club";

export async function GET() {
  try {
    await connectDB();
    const clubs = await Club.find({ isPublic: true })
      .select("name slug description city logo members")
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    return apiSuccess({ clubs });
  } catch (err) {
    console.error("List clubs:", err);
    return apiError("Failed to load clubs", 500);
  }
}

export async function POST(request) {
  try {
    const user = await getAuthUser();
    if (!user) return apiError("Unauthorized", 401);

    const body = await request.json();
    const { name, description, city } = body;
    if (!name?.trim()) return apiError("Club name is required");

    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    await connectDB();

    const existing = await Club.findOne({ slug });
    if (existing) return apiError("Club slug already exists", 409);

    const club = await Club.create({
      name: name.trim(),
      slug,
      description: description || "",
      city: city || "",
      createdBy: user.id,
      members: [{ user: user.id, role: "ADMIN" }],
      captains: [user.id],
    });

    return apiSuccess({ club }, 201);
  } catch (err) {
    console.error("Create club:", err);
    return apiError("Failed to create club", 500);
  }
}
