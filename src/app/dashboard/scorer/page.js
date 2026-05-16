"use client";

import useSWR from "swr";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { MatchCard } from "@/components/matches/MatchCard";
import { Button } from "@/components/ui/Button";
import { fetcher } from "@/hooks/useFetch";
import { Plus } from "lucide-react";

export default function ScorerDashboard() {
  const { data, isLoading } = useSWR("/matches?status=LIVE", fetcher);
  const { data: scheduled } = useSWR("/matches?status=SCHEDULED", fetcher);

  const live = data?.matches || [];
  const upcoming = scheduled?.matches || [];

  return (
    <DashboardShell
      title="Scorer Console"
      subtitle="Live scoring & match management"
      nav={[
        { href: "/dashboard/scorer", label: "Scorer" },
        { href: "/matches", label: "All Matches" },
        { href: "/matches/new", label: "New Match" },
        { href: "/scoring/demo", label: "Demo" },
      ]}
    >
      <div className="mb-6 flex justify-end">
        <Link href="/matches/new">
          <Button variant="primary" className="gap-2">
            <Plus className="h-4 w-4" /> New Match
          </Button>
        </Link>
      </div>

      <h2 className="mb-3 font-semibold text-red-600">Live Matches</h2>
      {isLoading ? (
        <p className="text-muted">Loading…</p>
      ) : live.length ? (
        <div className="mb-8 grid gap-4 sm:grid-cols-2">
          {live.map((m) => (
            <div key={m._id}>
              <MatchCard match={m} />
              <Link
                href={`/scoring/${m._id}`}
                className="mt-2 block text-center text-sm font-semibold text-primary hover:underline"
              >
                Open Scorer →
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <p className="mb-8 text-muted">No live matches.</p>
      )}

      <h2 className="mb-3 font-semibold">Scheduled</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {upcoming.map((m) => (
          <MatchCard key={m._id} match={m} />
        ))}
      </div>
    </DashboardShell>
  );
}
