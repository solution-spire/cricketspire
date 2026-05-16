import { connectDB } from "@/lib/mongodb";
import { apiError, apiSuccess, setAuthCookie } from "@/lib/auth";
import { signToken } from "@/lib/jwt";
import User from "@/models/User";
import PlayerProfile from "@/models/PlayerProfile";
import { ROLES } from "@/config/roles";

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, password, phone } = body;

    if (!name?.trim() || !email?.trim() || !password) {
      return apiError("Name, email and password are required");
    }

    if (password.length < 6) {
      return apiError("Password must be at least 6 characters");
    }

    await connectDB();

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return apiError("Email already registered", 409);
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      phone: phone?.trim(),
      role: ROLES.USER,
    });

    const profile = await PlayerProfile.create({
      user: user._id,
      displayName: name.trim(),
    });

    user.playerProfile = profile._id;
    await user.save();

    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    const response = apiSuccess({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        playerProfile: profile._id.toString(),
      },
      token,
    }, 201);

    setAuthCookie(response, token);
    return response;
  } catch (err) {
    console.error("Register error:", err);
    return apiError("Registration failed", 500);
  }
}
