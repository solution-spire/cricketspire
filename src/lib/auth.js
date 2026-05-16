import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { decodeToken } from "@/lib/jwt";

export const AUTH_COOKIE = "cricket_spire_token";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};

export async function getAuthUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  if (!token) return null;

  const decoded = decodeToken(token);
  if (!decoded?.userId) return null;

  await connectDB();
  const user = await User.findById(decoded.userId)
    .select("-password")
    .lean();
  if (!user) return null;

  return {
    ...user,
    id: user._id.toString(),
  };
}

export function setAuthCookie(response, token) {
  response.cookies.set(AUTH_COOKIE, token, {
    ...cookieOptions,
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearAuthCookie(response) {
  response.cookies.set(AUTH_COOKIE, "", {
    ...cookieOptions,
    maxAge: 0,
  });
}

/** Use NextResponse so route handlers can set cookies via response.cookies */
export function apiError(message, status = 400) {
  return NextResponse.json({ success: false, message }, { status });
}

export function apiSuccess(data, status = 200) {
  return NextResponse.json({ success: true, ...data }, { status });
}
