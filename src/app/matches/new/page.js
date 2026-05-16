"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { fetcher } from "@/hooks/useFetch";

export default function NewMatchPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { data: teamsData } = useSWR("/teams", fetcher);
  const { data: tournamentsData } = useSWR("/tournaments", fetcher);
  const { register, handleSubmit } = useForm();

  const teams = teamsData?.teams || [];
  const tournaments = tournamentsData?.tournaments || [];

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await api.post("/matches", {
        title: data.title || `${data.teamAName} vs ${data.teamBName}`,
        teamA: data.teamA,
        teamB: data.teamB,
        tournamentId: data.tournamentId || undefined,
        venue: data.venue,
        oversLimit: Number(data.oversLimit) || 20,
        scheduledAt: data.scheduledAt || new Date().toISOString(),
      });
      toast.success("Match scheduled!");
      router.push(`/matches/${res.data.match._id}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardShell title="Schedule Match" nav={[{ href: "/matches", label: "Back" }]}>
      <Card className="max-w-lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Title</label>
            <input className="input-field" {...register("title")} placeholder="Optional" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Team A</label>
            <select className="input-field" {...register("teamA", { required: true })}>
              <option value="">Select team</option>
              {teams.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Team B</label>
            <select className="input-field" {...register("teamB", { required: true })}>
              <option value="">Select team</option>
              {teams.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Tournament (optional)</label>
            <select className="input-field" {...register("tournamentId")}>
              <option value="">None</option>
              {tournaments.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Overs</label>
            <input
              type="number"
              className="input-field"
              defaultValue={20}
              {...register("oversLimit")}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Venue</label>
            <input className="input-field" {...register("venue")} />
          </div>
          <Button type="submit" variant="primary" loading={loading}>
            Schedule
          </Button>
        </form>
      </Card>
    </DashboardShell>
  );
}
