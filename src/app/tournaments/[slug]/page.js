"use client";

import useSWR from "swr";
import Link from "next/link";
import { useParams } from "next/navigation";
import api from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { PointsTable } from "@/components/tournaments/PointsTable";
import { MatchCard } from "@/components/matches/MatchCard";
import { Card } from "@/components/ui/Card";

export default function TournamentDetailPage() {
  const { slug } = useParams();
  const { data, isLoading } = useSWR(`tournament-${slug}`, () =>
    api.get(`/tournaments/${slug}`).then((r) => r.data)
  );

  const tournament = data?.tournament;
  const matches = data?.matches || [];

  if (isLoading) return <p className="p-8 text-center text-muted">Loading…</p>;
  if (!tournament) return <p className="p-8 text-center">Tournament not found</p>;

  return (
    <DashboardShell
      title={tournament.name}
      subtitle={`${tournament.format} · ${tournament.status}`}
      nav={[
        { href: "/tournaments", label: "All" },
        { href: `/tournaments/${slug}`, label: "Overview" },
      ]}
    >
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-muted">Teams</p>
          <p className="text-2xl font-bold">{tournament.teams?.length || 0}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Matches</p>
          <p className="text-2xl font-bold">{matches.length}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Venue</p>
          <p className="font-semibold">{tournament.venue || "TBD"}</p>
        </Card>
      </div>

      <h2 className="mb-4 text-lg font-semibold">Points Table</h2>
      <PointsTable
        entries={tournament.pointsTable}
        teams={tournament.teams}
      />

      <h2 className="mb-4 mt-10 text-lg font-semibold">Fixtures</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {matches.map((m) => (
          <MatchCard key={m._id} match={m} />
        ))}
        {!matches.length && (
          <Card className="text-muted">No fixtures yet.</Card>
        )}
      </div>

      <Link
        href="/matches/new"
        className="mt-6 inline-block text-sm font-semibold text-primary hover:underline"
      >
        + Schedule a match
      </Link>
    </DashboardShell>
  );
}
