"use client";

import { Suspense, useEffect } from "react";
import useSWR from "swr";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import api from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Card } from "@/components/ui/Card";
import { SquadBuilder } from "@/components/teams/SquadBuilder";
import toast from "react-hot-toast";

function TeamDetailContent() {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const setup = searchParams.get("setup") === "1";

  const { data, isLoading, mutate } = useSWR(`team-${id}`, () =>
    api.get(`/teams/${id}`).then((r) => r.data)
  );

  const team = data?.team;
  const clubId = team?.club?._id?.toString() || team?.club?.toString();

  useEffect(() => {
    if (setup && team) {
      toast.success("Search players below and tap Add to build your squad");
    }
  }, [setup, team]);

  if (isLoading) return <p className="p-8 text-center text-muted">Loading…</p>;
  if (!team) return <p className="p-8 text-center">Team not found</p>;

  const playing = team.squad?.filter((s) => !s.isBench) || [];
  const bench = team.squad?.filter((s) => s.isBench) || [];

  return (
    <DashboardShell
      title={team.name}
      subtitle={
        team.club?.name
          ? `Club: ${team.club.name}`
          : "Add players from CricketSpire accounts"
      }
      nav={[
        { href: "/teams", label: "Teams" },
        { href: `/teams/${id}`, label: team.name },
        ...(team.club?.slug
          ? [{ href: `/clubs/${team.club.slug}`, label: "Club" }]
          : []),
      ]}
    >
      <Card className="mb-6 border-primary/20 bg-primary-50/50">
        <p className="text-sm text-foreground">
          <strong>How it works:</strong> Search any registered user by name or email,
          then click <strong>Add</strong>. They must have signed up on CricketSpire.
          Use the checkbox to limit search to your club members only.
        </p>
      </Card>

      <SquadBuilder
        teamId={id}
        squad={team.squad || []}
        clubId={clubId}
        onUpdated={mutate}
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-3 font-semibold">Playing XI ({playing.length})</h3>
          <ul className="space-y-2 text-sm">
            {playing.map((s, i) => (
              <li key={i} className="flex justify-between rounded-lg bg-background px-3 py-2">
                <span>
                  {s.player?.displayName || s.user?.name || "Player"}
                  {s.isCaptain && (
                    <span className="ml-2 text-xs text-secondary">(C)</span>
                  )}
                </span>
                <span className="text-muted">#{s.jerseyNumber || "—"}</span>
              </li>
            ))}
            {!playing.length && <p className="text-muted">Add players above</p>}
          </ul>
        </Card>
        <Card>
          <h3 className="mb-3 font-semibold">Bench ({bench.length})</h3>
          <ul className="space-y-2 text-sm">
            {bench.map((s, i) => (
              <li key={i} className="rounded-lg bg-background px-3 py-2">
                {s.player?.displayName || s.user?.name || "Bench"}
              </li>
            ))}
            {!bench.length && <p className="text-muted">No bench players</p>}
          </ul>
        </Card>
      </div>

      {team.squad?.length >= 2 && (
        <div className="mt-6">
          <Link
            href="/matches/new"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Schedule a match with this team →
          </Link>
        </div>
      )}
    </DashboardShell>
  );
}

export default function TeamDetailPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center text-muted">Loading…</p>}>
      <TeamDetailContent />
    </Suspense>
  );
}
