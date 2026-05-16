"use client";

import { useEffect, useState } from "react";
import useSWR from "swr";
import Link from "next/link";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ScorecardView } from "@/components/matches/ScorecardView";
import { LiveScorebar } from "@/components/scoring/LiveScorebar";
import { useAuthContext } from "@/context/AuthProvider";
import { canScore } from "@/lib/permissions";

export default function MatchDetailPage() {
  const { id } = useParams();
  const { user } = useAuthContext();
  const { data, mutate } = useSWR(
    `match-${id}`,
    () => api.get(`/matches/${id}`).then((r) => r.data),
    { refreshInterval: 5000 }
  );

  const match = data?.match;
  const summary = data?.summary;
  const [tossWinner, setTossWinner] = useState("");
  const [tossDecision, setTossDecision] = useState("BAT");

  useEffect(() => {
    if (match?.teamA) setTossWinner(match.teamA._id || match.teamA);
  }, [match]);

  const recordToss = async () => {
    try {
      await api.post(`/matches/${id}/toss`, {
        winnerTeamId: tossWinner,
        decision: tossDecision,
      });
      toast.success("Toss recorded");
      mutate();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const startMatch = async () => {
    try {
      const teamAId = match.teamA._id || match.teamA;
      const teamBId = match.teamB._id || match.teamB;
      const batFirst =
        match.toss?.decision === "BAT"
          ? match.toss.winnerTeamId
          : match.toss.winnerTeamId?.toString() === teamAId?.toString()
            ? teamBId
            : teamAId;

      await api.post(`/matches/${id}/start`, {
        battingTeamId: batFirst,
        bowlingTeamId: batFirst?.toString() === teamAId?.toString() ? teamBId : teamAId,
        strikerId: "p1",
        nonStrikerId: "p2",
        bowlerId: "p3",
        playingXI: ["p1", "p2", "p3"],
      });
      toast.success("Match started!");
      mutate();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (!match) {
    return <p className="p-8 text-center text-muted">Loading match…</p>;
  }

  const inn = match.innings?.[match.currentInningsIndex ?? 0];
  const score = inn ? `${inn.totalRuns}/${inn.totalWickets}` : "—";

  return (
    <div className="min-h-screen bg-background pb-8">
      {match.status === "LIVE" && (
        <LiveScorebar
          teamName={match.teamA?.name}
          score={score}
          overs={inn?.totalOvers}
          runRate={inn?.runRate}
          target={inn?.target}
          requiredRate={inn?.requiredRate}
        />
      )}

      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase text-muted">{match.status}</p>
            <h1 className="text-2xl font-bold">
              {match.teamA?.name} vs {match.teamB?.name}
            </h1>
            {summary?.result?.summary && (
              <p className="mt-1 text-secondary">{summary.result.summary}</p>
            )}
          </div>
          <div className="flex gap-2">
            {canScore(user) && match.status === "LIVE" && (
              <Link href={`/scoring/${id}`}>
                <Button variant="primary">Score Live</Button>
              </Link>
            )}
            {canScore(user) && match.status === "SCHEDULED" && (
              <Button variant="secondary" onClick={startMatch}>
                Start Match
              </Button>
            )}
          </div>
        </div>

        {match.status === "TOSS" && canScore(user) && (
          <Card className="mb-6">
            <h3 className="font-semibold">Record Toss</h3>
            <div className="mt-3 flex flex-wrap gap-3">
              <select
                className="input-field max-w-xs"
                value={tossWinner}
                onChange={(e) => setTossWinner(e.target.value)}
              >
                <option value={match.teamA._id}>{match.teamA.name}</option>
                <option value={match.teamB._id}>{match.teamB.name}</option>
              </select>
              <select
                className="input-field max-w-xs"
                value={tossDecision}
                onChange={(e) => setTossDecision(e.target.value)}
              >
                <option value="BAT">Bat</option>
                <option value="BOWL">Bowl</option>
              </select>
              <Button variant="primary" onClick={recordToss}>
                Save Toss
              </Button>
            </div>
          </Card>
        )}

        {match.status === "SCHEDULED" && canScore(user) && !match.toss?.winnerTeamId && (
          <Card className="mb-6">
            <h3 className="mb-2 font-semibold">Toss</h3>
            <Button variant="outline" onClick={recordToss}>
              Quick Toss (Team A bats)
            </Button>
          </Card>
        )}

        {(match.ballEvents?.length > 0 || match.status === "LIVE") && (
          <ScorecardView match={match} />
        )}
      </div>
    </div>
  );
}
