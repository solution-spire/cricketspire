"use client";

import useSWR from "swr";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { QuickLinks } from "@/components/dashboard/QuickLinks";
import { fetcher } from "@/hooks/useFetch";
import { Users, Shuffle, Trophy, Radio } from "lucide-react";

export default function CaptainDashboard() {
  const { data } = useSWR("/clubs", fetcher);
  const clubs = data?.clubs || [];

  return (
    <DashboardShell
      title="Club Captain"
      subtitle="Manage squads, shuffle teams, and score matches"
      nav={[
        { href: "/dashboard/captain", label: "Captain" },
        { href: "/clubs", label: "Clubs" },
        { href: "/teams", label: "Teams" },
        { href: "/dashboard/scorer", label: "Scoring" },
      ]}
    >
      {clubs.length > 0 && (
        <div className="mb-8 rounded-2xl border border-border bg-primary-50 p-4">
          <p className="text-sm font-medium text-primary">Your clubs</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {clubs.slice(0, 5).map((c) => (
              <Link
                key={c._id}
                href={`/clubs/${c.slug}`}
                className="rounded-lg bg-card px-3 py-1 text-sm font-semibold shadow-sm hover:text-primary"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      <QuickLinks
        links={[
          {
            href: "/clubs/new",
            title: "Create Club",
            description: "Start a gully or turf club",
            icon: Users,
            primary: true,
          },
          {
            href: clubs[0] ? `/clubs/${clubs[0].slug}/shuffle` : "/clubs",
            title: "Auto Shuffle",
            description: "Snake-draft balanced teams",
            icon: Shuffle,
          },
          {
            href: "/teams",
            title: "Squads",
            description: "Playing XI & impact players",
            icon: Users,
          },
          {
            href: "/tournaments",
            title: "Tournaments",
            description: "Enter teams in leagues",
            icon: Trophy,
          },
          {
            href: "/dashboard/scorer",
            title: "Live Scoring",
            description: "Score club matches live",
            icon: Radio,
          },
        ]}
      />
    </DashboardShell>
  );
}
