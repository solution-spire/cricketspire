import { NextResponse } from "next/server";

const AUTH_COOKIE = "cricket_spire_token";

const publicPaths = [
  "/",
  "/login",
  "/register",
  "/tournaments",
  "/leaderboards",
  "/turfs",
];

const protectedPrefixes = [
  "/dashboard",
  "/profile",
  "/clubs",
  "/teams",
  "/matches/new",
  "/scoring",
  "/admin",
  "/turf-owner",
];

const roleRoutes = {
  "/admin": ["SUPER_ADMIN"],
  "/turf-owner": ["TURF_OWNER", "SUPER_ADMIN"],
  "/scoring": [
    "LIVE_SCORER",
    "TOURNAMENT_ORGANIZER",
    "CLUB_CAPTAIN",
    "SUPER_ADMIN",
  ],
};

function isPublic(pathname) {
  if (publicPaths.includes(pathname)) return true;
  if (pathname.startsWith("/scoring/demo")) return true;
  if (/^\/matches\/[^/]+$/.test(pathname)) return true;
  if (/^\/turfs\/[^/]+/.test(pathname)) return true;
  if (/^\/tournaments\/[^/]+$/.test(pathname)) return true;
  return false;
}

function needsAuth(pathname) {
  if (pathname === "/matches" || pathname.startsWith("/matches/new")) return true;
  return protectedPrefixes.some((p) => pathname.startsWith(p));
}

function decodeJwtPayload(token) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json =
      typeof atob !== "undefined"
        ? atob(base64)
        : Buffer.from(base64, "base64").toString("utf8");
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function middleware(request) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/scoring/demo") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  if (isPublic(pathname) && !needsAuth(pathname)) {
    return NextResponse.next();
  }

  if (!needsAuth(pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(AUTH_COOKIE)?.value;

  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const payload = decodeJwtPayload(token);
  if (!payload?.userId) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  for (const [prefix, roles] of Object.entries(roleRoutes)) {
    if (pathname.startsWith(prefix) && !roles.includes(payload.role)) {
      return NextResponse.redirect(new URL(getRoleHome(payload.role), request.url));
    }
  }

  const response = NextResponse.next();
  response.headers.set("x-user-id", payload.userId);
  response.headers.set("x-user-role", payload.role || "USER");
  return response;
}

function getRoleHome(role) {
  const map = {
    SUPER_ADMIN: "/admin",
    TURF_OWNER: "/turf-owner",
    TOURNAMENT_ORGANIZER: "/dashboard/organizer",
    LIVE_SCORER: "/dashboard/scorer",
    CLUB_CAPTAIN: "/dashboard/captain",
    GROUP_ADMIN: "/dashboard/group-admin",
  };
  return map[role] || "/dashboard";
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
