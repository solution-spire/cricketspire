import { connectDB } from "@/lib/mongodb";
import { apiError, apiSuccess, setAuthCookie } from "@/lib/auth";
import { signToken } from "@/lib/jwt";
import User from "@/models/User";

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return apiError("Email and password are required");
    }

    await connectDB();

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+password"
    );

    if (!user || !(await user.comparePassword(password))) {
      return apiError("Invalid email or password", 401);
    }

    if (!user.isActive) {
      return apiError("Account is deactivated", 403);
    }

    user.lastLoginAt = new Date();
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
        avatar: user.avatar,
        playerProfile: user.playerProfile?.toString(),
      },
      token,
    });

    setAuthCookie(response, token);
    return response;
  } catch (err) {
    console.error("Login error:", err);
    return apiError("Login failed", 500);
  }
}
