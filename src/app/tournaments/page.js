"use client";

import useSWR from "swr";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { fetcher } from "@/hooks/useFetch";
import { useAuthContext } from "@/context/AuthProvider";
import { canManageTournaments } from "@/lib/permissions";
import { Plus } from "lucide-react";

export default function TournamentsPage() {
  const { data, isLoading } = useSWR("/tournaments", fetcher);
  const { user } = useAuthContext();
  const tournaments = data?.tournaments || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Tournaments</h1>
          <p className="text-muted">Leagues, groups, and knockouts</p>
        </div>
        {canManageTournaments(user) && (
          <Link href="/tournaments/new">
            <Button variant="primary" className="gap-2">
              <Plus className="h-4 w-4" /> Create
            </Button>
          </Link>
        )}
      </div>

      {isLoading && <p className="mt-8 text-muted">Loading…</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tournaments.map((t) => (
          <Link key={t._id} href={`/tournaments/${t.slug}`}>
            <Card hover>
              <h2 className="font-semibold">{t.name}</h2>
              <p className="text-sm text-muted">
                {t.format} · {t.status}
              </p>
              {t.venue && <p className="mt-1 text-xs text-muted">{t.venue}</p>}
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
