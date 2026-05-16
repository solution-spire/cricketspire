"use client";

import useSWR from "swr";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { MatchCard } from "@/components/matches/MatchCard";
import { Button } from "@/components/ui/Button";
import { fetcher } from "@/hooks/useFetch";
import { Plus } from "lucide-react";

export default function MatchesPage() {
  const { data, isLoading } = useSWR("/matches", fetcher);
  const matches = data?.matches || [];

  const live = matches.filter((m) => m.status === "LIVE");
  const rest = matches.filter((m) => m.status !== "LIVE");

  return (
    <DashboardShell
      title="Matches"
      subtitle="Fixtures, live scores, and results"
      nav={[
        { href: "/matches", label: "All" },
        { href: "/matches/new", label: "Schedule" },
      ]}
    >
      <div className="mb-6 flex justify-end">
        <Link href="/matches/new">
          <Button variant="primary" className="gap-2">
            <Plus className="h-4 w-4" /> Schedule Match
          </Button>
        </Link>
      </div>

      {live.length > 0 && (
        <>
          <h2 className="mb-3 font-semibold text-red-600">Live</h2>
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {live.map((m) => (
              <MatchCard key={m._id} match={m} />
            ))}
          </div>
        </>
      )}

      {isLoading ? (
        <p className="text-muted">Loading…</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((m) => (
            <MatchCard key={m._id} match={m} />
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
