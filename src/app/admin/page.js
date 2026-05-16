"use client";

import useSWR from "swr";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { StatCard } from "@/components/dashboard/StatCard";
import { QuickLinks } from "@/components/dashboard/QuickLinks";
import { fetcher } from "@/hooks/useFetch";
import { Users, Trophy, MapPin, Radio } from "lucide-react";

export default function AdminPage() {
  const { data } = useSWR("/admin/stats", fetcher);
  const s = data?.stats || {};

  return (
    <DashboardShell
      title="Super Admin"
      subtitle="Platform overview & management"
      nav={[
        { href: "/admin", label: "Overview" },
        { href: "/admin/users", label: "Users" },
        { href: "/clubs", label: "Clubs" },
        { href: "/turfs", label: "Turfs" },
      ]}
    >
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Users" value={s.users ?? "—"} icon={Users} />
        <StatCard label="Clubs" value={s.clubs ?? "—"} icon={Users} />
        <StatCard
          label="Live Matches"
          value={s.liveMatches ?? 0}
          icon={Radio}
          accent="secondary"
        />
        <StatCard label="Tournaments" value={s.tournaments ?? "—"} icon={Trophy} />
      </div>

      <QuickLinks
        links={[
          {
            href: "/admin/users",
            title: "Manage Users",
            description: "Roles & account status",
            icon: Users,
            primary: true,
          },
          {
            href: "/tournaments/new",
            title: "Tournaments",
            description: "Create or edit tournaments",
            icon: Trophy,
          },
          {
            href: "/turfs",
            title: "Turfs",
            description: "All booking venues",
            icon: MapPin,
          },
        ]}
      />
    </DashboardShell>
  );
}
