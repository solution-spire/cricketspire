"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

function NewTeamForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const clubId = searchParams.get("clubId");
  const clubName = searchParams.get("clubName");
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit } = useForm({
    defaultValues: {
      name: clubName ? `${clubName} XI` : "",
    },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await api.post("/teams", {
        name: data.name,
        shortName: data.shortName,
        clubId: clubId || undefined,
      });
      const team = res.data.team;
      toast.success("Team created! Now add players to your squad.");
      router.push(`/teams/${team._id}?setup=1`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-lg">
      {clubName && (
        <p className="mb-4 rounded-xl bg-primary-50 px-3 py-2 text-sm text-primary">
          Creating team for club: <strong>{clubName}</strong>
        </p>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Team name</label>
          <input
            className="input-field"
            placeholder="e.g. Gully Warriors XI"
            {...register("name", { required: true })}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Short name (max 4)</label>
          <input
            className="input-field"
            placeholder="GWXI"
            maxLength={4}
            {...register("shortName")}
          />
        </div>
        <Button type="submit" variant="primary" loading={loading} className="w-full">
          Create team & add players
        </Button>
      </form>
    </Card>
  );
}

export default function NewTeamPage() {
  return (
    <DashboardShell
      title="Create Team"
      subtitle="Teams belong to a club. After creating, search and add players from the platform."
      nav={[
        { href: "/teams", label: "Teams" },
        { href: "/teams/new", label: "Create" },
      ]}
    >
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <NewTeamForm />
      </Suspense>
    </DashboardShell>
  );
}
