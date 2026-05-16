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
import { TOURNAMENT_FORMATS } from "@/config/constants";

export default function NewTournamentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [selectedTeams, setSelectedTeams] = useState([]);
  const { data: teamsData } = useSWR("/teams", fetcher);
  const { register, handleSubmit } = useForm();

  const teams = teamsData?.teams || [];

  const toggleTeam = (id) => {
    setSelectedTeams((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await api.post("/tournaments", {
        ...data,
        teamIds: selectedTeams,
        oversPerInnings: Number(data.oversPerInnings) || 20,
      });
      toast.success("Tournament created!");
      router.push(`/tournaments/${res.data.tournament.slug}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardShell title="Create Tournament" nav={[{ href: "/tournaments", label: "Back" }]}>
      <Card className="max-w-lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Name</label>
            <input className="input-field" {...register("name", { required: true })} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Format</label>
            <select className="input-field" {...register("format")}>
              {Object.values(TOURNAMENT_FORMATS).map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Venue</label>
            <input className="input-field" {...register("venue")} />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">Teams</label>
            <div className="flex flex-wrap gap-2">
              {teams.map((t) => (
                <button
                  key={t._id}
                  type="button"
                  onClick={() => toggleTeam(t._id)}
                  className={`rounded-xl border px-3 py-1.5 text-sm ${
                    selectedTeams.includes(t._id)
                      ? "border-primary bg-primary text-white"
                      : "border-border bg-card"
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>
          <Button type="submit" variant="primary" loading={loading}>
            Create
          </Button>
        </form>
      </Card>
    </DashboardShell>
  );
}
