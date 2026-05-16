"use client";

import { useState } from "react";
import useSWR from "swr";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAuthContext } from "@/context/AuthProvider";

export default function ProfilePage() {
  const { user } = useAuthContext();
  const { data, mutate } = useSWR("player-me", () =>
    api.get("/players/me").then((r) => r.data)
  );
  const [loading, setLoading] = useState(false);
  const profile = data?.profile;

  const { register, handleSubmit, reset } = useForm({
    values: profile
      ? {
          displayName: profile.displayName,
          battingStyle: profile.battingStyle,
          bowlingStyle: profile.bowlingStyle,
          playerRole: profile.playerRole,
        }
      : undefined,
  });

  const onSubmit = async (formData) => {
    setLoading(true);
    try {
      await api.patch("/players/me", formData);
      toast.success("Profile updated");
      mutate();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardShell
      title="My Profile"
      subtitle={user?.email}
      nav={[{ href: "/profile", label: "Profile" }, { href: "/dashboard", label: "Dashboard" }]}
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 font-semibold">Account</h3>
          <p className="text-sm">
            <span className="text-muted">Name:</span> {user?.name}
          </p>
          <p className="mt-2 text-sm">
            <span className="text-muted">Role:</span>{" "}
            <span className="font-semibold text-primary">{user?.role}</span>
          </p>
        </Card>

        <Card>
          <h3 className="mb-4 font-semibold">Career Stats</h3>
          {profile?.stats ? (
            <div className="grid grid-cols-2 gap-3 text-sm">
              <p>Matches: {profile.stats.matches}</p>
              <p>Runs: {profile.stats.runs}</p>
              <p>Wickets: {profile.stats.wickets}</p>
              <p>SR: {profile.stats.strikeRate}</p>
              <p>Rating: {profile.rating}</p>
              <p>Rank: #{profile.globalRank || "—"}</p>
            </div>
          ) : (
            <p className="text-muted">Play matches to build stats</p>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <h3 className="mb-4 font-semibold">Player Card</h3>
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">Display name</label>
              <input className="input-field" {...register("displayName")} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Role</label>
              <select className="input-field" {...register("playerRole")}>
                <option value="BATSMAN">Batsman</option>
                <option value="BOWLER">Bowler</option>
                <option value="ALL_ROUNDER">All-rounder</option>
                <option value="WK">Wicket-keeper</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Batting</label>
              <select className="input-field" {...register("battingStyle")}>
                <option value="RIGHT_HAND">Right hand</option>
                <option value="LEFT_HAND">Left hand</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Bowling</label>
              <select className="input-field" {...register("bowlingStyle")}>
                <option value="NONE">None</option>
                <option value="RIGHT_ARM_FAST">Right arm fast</option>
                <option value="RIGHT_ARM_SPIN">Right arm spin</option>
                <option value="LEFT_ARM_MEDIUM">Left arm medium</option>
              </select>
            </div>
            <Button type="submit" variant="primary" loading={loading}>
              Save
            </Button>
          </form>
        </Card>
      </div>
    </DashboardShell>
  );
}
