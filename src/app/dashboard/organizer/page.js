"use client";

import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { QuickLinks } from "@/components/dashboard/QuickLinks";
import { Button } from "@/components/ui/Button";
import { Trophy, Calendar, Radio, BarChart3 } from "lucide-react";

export default function OrganizerDashboard() {
  return (
    <DashboardShell
      title="Tournament Organizer"
      subtitle="Create leagues, fixtures, and points tables"
      nav={[
        { href: "/dashboard/organizer", label: "Organizer" },
        { href: "/tournaments", label: "Tournaments" },
        { href: "/matches/new", label: "Fixtures" },
      ]}
    >
      <div className="mb-6">
        <Link href="/tournaments/new">
          <Button variant="secondary">+ Create Tournament</Button>
        </Link>
      </div>

      <QuickLinks
        links={[
          {
            href: "/tournaments/new",
            title: "New Tournament",
            description: "League, IPL groups, or knockout",
            icon: Trophy,
            primary: true,
          },
          {
            href: "/matches/new",
            title: "Schedule Match",
            description: "Add fixtures to a tournament",
            icon: Calendar,
          },
          {
            href: "/matches",
            title: "All Matches",
            description: "Manage live and completed games",
            icon: Calendar,
          },
          {
            href: "/dashboard/scorer",
            title: "Live Scoring",
            description: "Score tournament matches",
            icon: Radio,
          },
          {
            href: "/leaderboards",
            title: "Leaderboards",
            description: "Rankings & analytics",
            icon: BarChart3,
          },
        ]}
      />
    </DashboardShell>
  );
}
