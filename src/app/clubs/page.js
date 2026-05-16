"use client";

import useSWR from "swr";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { fetcher } from "@/hooks/useFetch";
import { Plus, Users } from "lucide-react";

export default function ClubsPage() {
  const { data, isLoading } = useSWR("/clubs", fetcher);
  const clubs = data?.clubs || [];

  return (
    <DashboardShell
      title="Clubs"
      subtitle="Gully clubs, weekly check-ins, and rankings"
      nav={[
        { href: "/clubs", label: "All Clubs" },
        { href: "/clubs/new", label: "Create" },
      ]}
    >
      <div className="mb-6 flex justify-end">
        <Link href="/clubs/new">
          <Button variant="primary" className="gap-2">
            <Plus className="h-4 w-4" /> Create Club
          </Button>
        </Link>
      </div>

      {isLoading && <p className="text-muted">Loading…</p>}

      {!isLoading && !clubs.length && (
        <EmptyState
          title="No clubs yet"
          message="Create your first club or run npm run seed"
          action={
            <Link href="/clubs/new">
              <Button variant="primary">Create Club</Button>
            </Link>
          }
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {clubs.map((club) => (
          <Link key={club._id} href={`/clubs/${club.slug}`}>
            <Card hover>
              <Users className="mb-2 h-8 w-8 text-primary" />
              <h2 className="font-semibold">{club.name}</h2>
              <p className="text-sm text-muted">{club.city || "—"}</p>
              <p className="mt-2 text-xs text-muted">
                {club.members?.length || 0} members
              </p>
            </Card>
          </Link>
        ))}
      </div>
    </DashboardShell>
  );
}
