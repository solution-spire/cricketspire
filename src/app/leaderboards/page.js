"use client";

import useSWR from "swr";
import api from "@/lib/api";
import { Card } from "@/components/ui/Card";

const fetcher = () =>
  api.get("/leaderboards?type=GLOBAL").then((r) => r.data.leaderboard);

export default function LeaderboardsPage() {
  const { data, isLoading } = useSWR("leaderboard-global", fetcher);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold">Global Leaderboard</h1>
      <p className="text-muted">Top performers this season</p>

      {isLoading && <p className="mt-8 text-muted">Loading…</p>}

      <Card className="mt-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-muted">
              <th className="pb-3 pr-4">#</th>
              <th className="pb-3 pr-4">Player</th>
              <th className="pb-3 pr-4">Runs</th>
              <th className="pb-3">Wickets</th>
            </tr>
          </thead>
          <tbody>
            {data?.entries?.map((e) => (
              <tr key={e.player?._id} className="border-b border-border/60">
                <td className="py-3 pr-4 font-semibold text-primary">{e.rank}</td>
                <td className="py-3 pr-4">{e.player?.displayName || "—"}</td>
                <td className="py-3 pr-4">{e.runs}</td>
                <td className="py-3">{e.wickets}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!isLoading && !data?.entries?.length && (
          <p className="py-8 text-center text-muted">No rankings yet.</p>
        )}
      </Card>
    </div>
  );
}
