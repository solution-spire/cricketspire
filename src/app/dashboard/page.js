"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/context/AuthProvider";
import { getDashboardPath } from "@/lib/permissions";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { QuickLinks } from "@/components/dashboard/QuickLinks";
import { Trophy, Users, MapPin, User, Calendar } from "lucide-react";
import { ROLES } from "@/config/roles";

const USER_LINKS = [
  { href: "/matches", title: "Matches", description: "Live & upcoming fixtures", icon: Calendar, primary: true },
  { href: "/clubs", title: "Clubs", description: "Join clubs & weekly check-in", icon: Users },
  { href: "/tournaments", title: "Tournaments", description: "Leagues & points tables", icon: Trophy },
  { href: "/turfs", title: "Book Turf", description: "Find grounds near you", icon: MapPin },
  { href: "/leaderboards", title: "Leaderboards", description: "Global rankings", icon: Trophy },
  { href: "/profile", title: "My Profile", description: "Stats & player card", icon: User },
];

const ROLE_HOME = {
  [ROLES.SUPER_ADMIN]: "/admin",
  [ROLES.TURF_OWNER]: "/turf-owner",
  [ROLES.TOURNAMENT_ORGANIZER]: "/dashboard/organizer",
  [ROLES.LIVE_SCORER]: "/dashboard/scorer",
  [ROLES.CLUB_CAPTAIN]: "/dashboard/captain",
  [ROLES.GROUP_ADMIN]: "/dashboard/group-admin",
};

export default function DashboardPage() {
  const { user, isLoading } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user && ROLE_HOME[user.role]) {
      router.replace(ROLE_HOME[user.role]);
    }
  }, [user, isLoading, router]);

  if (isLoading || (user && ROLE_HOME[user.role])) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-muted">
        Loading…
      </div>
    );
  }

  return (
    <DashboardShell
      title={`Hello, ${user?.name || "Player"}`}
      subtitle="Your cricket hub"
      nav={[
        { href: "/dashboard", label: "Home" },
        { href: "/profile", label: "Profile" },
        { href: "/matches", label: "Matches" },
      ]}
    >
      <QuickLinks links={USER_LINKS} />
    </DashboardShell>
  );
}
