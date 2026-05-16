"use client";

import useSWR from "swr";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { fetcher } from "@/hooks/useFetch";
import { Plus, Users } from "lucide-react";

export default function TeamsPage() {
  const { data, isLoading } = useSWR("/teams", fetcher);
  const teams = data?.teams || [];

  return (
    <DashboardShell
      title="Teams"
      subtitle="Create a team under your club, then search & add players"
      nav={[
        { href: "/teams", label: "All Teams" },
        { href: "/teams/new", label: "Create Team" },
        { href: "/clubs", label: "Clubs" },
      ]}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted max-w-xl">
          Flow: <strong>Club</strong> → <strong>Create team</strong> →{" "}
          <strong>Search players</strong> (platform accounts) → Schedule matches
        </p>
        <Link href="/teams/new">
          <Button variant="primary" className="gap-2">
            <Plus className="h-4 w-4" /> Create Team
          </Button>
        </Link>
      </div>

      {isLoading && <p className="text-muted">Loading…</p>}

      {!isLoading && !teams.length && (
        <EmptyState
          title="No teams yet"
          message="Create a team from your club page, or use Create Team below."
          action={
            <Link href="/teams/new">
              <Button variant="primary">Create Team</Button>
            </Link>
          }
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {teams.map((team) => (
          <Link key={team._id} href={`/teams/${team._id}`}>
            <Card hover>
              <Users className="mb-2 h-7 w-7 text-primary" />
              <h2 className="font-semibold">{team.name}</h2>
              {team.club?.name && (
                <p className="text-xs text-primary">{team.club.name}</p>
              )}
              <p className="mt-2 text-sm text-muted">
                Squad: {team.squad?.length || 0} players
              </p>
              <p className="mt-2 text-xs font-medium text-secondary">
                Tap to manage squad →
              </p>
            </Card>
          </Link>
        ))}
      </div>
    </DashboardShell>
  );
}
