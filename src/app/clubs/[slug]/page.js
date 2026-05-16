"use client";

import { useState } from "react";
import useSWR from "swr";
import Link from "next/link";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Plus, Users } from "lucide-react";

export default function ClubDetailPage() {
  const { slug } = useParams();
  const { data, mutate, isLoading } = useSWR(`/clubs/${slug}`, () =>
    api.get(`/clubs/${slug}`).then((r) => r.data)
  );
  const { data: teamsData } = useSWR(
    data?.club?._id ? `/teams?club=${data.club._id}` : null,
    () => api.get(`/teams?club=${data.club._id}`).then((r) => r.data)
  );
  const [joining, setJoining] = useState(false);

  const club = data?.club;
  const teams = teamsData?.teams || club?.teams || [];

  const checkIn = async () => {
    try {
      await api.post(`/clubs/${slug}/checkin`);
      toast.success("Checked in for this week!");
      mutate();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const joinClub = async () => {
    setJoining(true);
    try {
      await api.post(`/clubs/${slug}/join`);
      toast.success("Joined club!");
      mutate();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setJoining(false);
    }
  };

  if (isLoading) return <p className="p-8 text-center text-muted">Loading…</p>;
  if (!club) return <p className="p-8 text-center">Club not found</p>;

  const createTeamHref = `/teams/new?clubId=${club._id}&clubName=${encodeURIComponent(club.name)}`;

  return (
    <DashboardShell
      title={club.name}
      subtitle={club.city || club.description}
      nav={[
        { href: `/clubs/${slug}`, label: "Overview" },
        { href: createTeamHref, label: "Create Team" },
        { href: `/clubs/${slug}/shuffle`, label: "Auto Shuffle" },
      ]}
    >
      <div className="mb-6 flex flex-wrap gap-3">
        <Button variant="primary" onClick={checkIn}>
          Weekly Check-in
        </Button>
        <Button variant="outline" onClick={joinClub} loading={joining}>
          Join Club
        </Button>
        <Link href={createTeamHref}>
          <Button variant="secondary" className="gap-2">
            <Plus className="h-4 w-4" />
            Create Team
          </Button>
        </Link>
        <Link href={`/clubs/${slug}/shuffle`}>
          <Button variant="outline">Auto Shuffle</Button>
        </Link>
      </div>

      <Card className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-semibold">Club Teams</h3>
          <Link href={createTeamHref}>
            <Button variant="primary" className="gap-1 py-2 text-sm">
              <Plus className="h-4 w-4" /> New Team
            </Button>
          </Link>
        </div>
        <p className="mt-1 text-sm text-muted">
          Each team needs players added from platform accounts (search by name/email).
        </p>
        {teams.length ? (
          <ul className="mt-4 space-y-2">
            {teams.map((t) => (
              <li key={t._id}>
                <Link
                  href={`/teams/${t._id}`}
                  className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3 transition hover:border-primary/30 hover:bg-primary-50/30"
                >
                  <span className="font-medium">{t.name}</span>
                  <span className="text-sm text-muted">
                    {t.squad?.length || 0} players · Manage →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-muted">
            No teams yet. Click <strong>Create Team</strong> to add your first XI.
          </p>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="font-semibold">Members ({club.members?.length})</h3>
          <p className="mt-1 text-xs text-muted">
            Invite friends to register, then they appear in player search.
          </p>
          <ul className="mt-3 space-y-2">
            {club.members?.map((m, i) => (
              <li
                key={i}
                className="flex justify-between rounded-lg bg-background px-3 py-2 text-sm"
              >
                <span>{m.user?.name || "Member"}</span>
                <span className="text-muted">{m.role}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h3 className="font-semibold">Internal Rankings</h3>
          <ul className="mt-3 space-y-2">
            {club.rankings?.length ? (
              club.rankings.map((r, i) => (
                <li key={i} className="flex justify-between text-sm">
                  <span>{r.player?.displayName || "Player"}</span>
                  <span className="font-semibold text-primary">{r.points} pts</span>
                </li>
              ))
            ) : (
              <p className="text-sm text-muted">No rankings yet</p>
            )}
          </ul>
        </Card>
      </div>
    </DashboardShell>
  );
}
