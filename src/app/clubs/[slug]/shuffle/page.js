"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function ClubShufflePage() {
  const { slug } = useParams();
  const [teams, setTeams] = useState(null);
  const [loading, setLoading] = useState(false);
  const [teamCount, setTeamCount] = useState(2);

  const runShuffle = async () => {
    setLoading(true);
    try {
      const res = await api.post(`/clubs/${slug}/shuffle`, {
        teamCount: Number(teamCount),
        useAll: false,
      });
      setTeams(res.data.teams);
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardShell
      title="Auto Shuffle"
      subtitle="Snake-draft balanced teams from checked-in players"
      nav={[{ href: `/clubs/${slug}`, label: "Club" }]}
    >
      <Card className="mb-6 max-w-md">
        <label className="mb-2 block text-sm font-medium">Number of teams</label>
        <select
          className="input-field"
          value={teamCount}
          onChange={(e) => setTeamCount(e.target.value)}
        >
          <option value={2}>2</option>
          <option value={3}>3</option>
          <option value={4}>4</option>
        </select>
        <Button
          className="mt-4 w-full"
          variant="primary"
          onClick={runShuffle}
          loading={loading}
        >
          Shuffle Checked-in Players
        </Button>
        <p className="mt-2 text-xs text-muted">
          Members must check in this week before shuffling.
        </p>
      </Card>

      {teams && (
        <div className="grid gap-4 sm:grid-cols-2">
          {teams.map((team, i) => (
            <Card key={i}>
              <h3 className="font-semibold text-primary">
                Team {i + 1}{" "}
                <span className="text-sm font-normal text-muted">
                  (rating {team.totalRating})
                </span>
              </h3>
              <ul className="mt-3 space-y-1 text-sm">
                {team.players.map((p, j) => (
                  <li key={j} className="flex justify-between rounded-lg bg-background px-2 py-1">
                    <span>{p.name || p.userId}</span>
                    <span className="text-muted">{p.rating}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
