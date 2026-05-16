"use client";

import { useCallback, useEffect } from "react";
import { useParams } from "next/navigation";
import useSWR from "swr";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { useScoringStore } from "@/store/scoringStore";
import { LiveScorebar } from "@/components/scoring/LiveScorebar";
import { ScorerConsole } from "@/components/scoring/ScorerConsole";
import { UndoButton } from "@/components/scoring/UndoButton";
import { Card } from "@/components/ui/Card";
const fetcher = (url) => api.get(url).then((r) => r.data.match);

const DEMO_MATCH = {
  id: "demo",
  oversLimit: 6,
  currentInningsIndex: 0,
  ballEvents: [],
  innings: [
    {
      status: "IN_PROGRESS",
      strikerId: "p1",
      nonStrikerId: "p2",
      currentBowlerId: "p3",
      playingXI: ["p1", "p2"],
    },
  ],
};

const DEMO_NAMES = {
  p1: "Striker",
  p2: "Non-Striker",
  p3: "Bowler",
};

export default function ScoringPage() {
  const params = useParams();
  const matchId = params.matchId;
  const isDemo = matchId === "demo";

  const { data: matchData } = useSWR(
    isDemo ? null : `/matches/${matchId}/score`,
    fetcher,
    { refreshInterval: isDemo ? 0 : 5000 }
  );

  const {
    hydrateFromMatch,
    inningsSnapshot,
    ballEvents,
    recordBall,
    undo,
    playerNames,
    error,
    clearError,
  } = useScoringStore();

  useEffect(() => {
    const match = isDemo
      ? { ...DEMO_MATCH, _id: "demo" }
      : matchData;
    if (match) {
      hydrateFromMatch(match, isDemo ? DEMO_NAMES : playerNames);
    }
  }, [matchData, isDemo, hydrateFromMatch]);

  const persistBall = useCallback(
    async (event) => {
      const result = recordBall(event);
      if (!result?.success) {
        toast.error(error || "Invalid ball");
        return;
      }
      if (!isDemo) {
        try {
          await api.post(`/matches/${matchId}/score`, {
            action: "ball",
            event,
            playerNames: isDemo ? DEMO_NAMES : playerNames,
          });
        } catch (err) {
          toast.error(err.message);
        }
      }
    },
    [recordBall, isDemo, matchId, playerNames, error]
  );

  const handleUndo = useCallback(async () => {
    const result = undo();
    if (!result?.success) {
      toast.error(result?.message || "Nothing to undo");
      return;
    }
    toast.success("Undone");
    if (!isDemo) {
      try {
        await api.post(`/matches/${matchId}/score`, {
          action: "undo",
          playerNames,
        });
      } catch (err) {
        toast.error(err.message);
      }
    }
  }, [undo, isDemo, matchId, playerNames]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      clearError();
    }
  }, [error, clearError]);

  const inn = inningsSnapshot;
  const scoreDisplay = inn
    ? `${inn.totalRuns}/${inn.totalWickets}`
    : "0/0";

  return (
    <div className="min-h-screen bg-background pb-8">
      <LiveScorebar
        teamName={isDemo ? "Demo XI" : "Live Innings"}
        score={scoreDisplay}
        overs={inn?.totalOvers ?? 0}
        runRate={inn?.runRate ?? 0}
        target={inn?.target}
        requiredRate={inn?.requiredRate}
      />

      <div className="mx-auto max-w-lg px-4 pt-6">
        <Card className="mb-4">
          <p className="text-xs text-muted uppercase">Event-sourced</p>
          <p className="text-sm font-medium">
            {ballEvents.length} ball events recorded
          </p>
        </Card>

        <ScorerConsole
          onBall={persistBall}
          strikerId={inn?.strikerId || "p1"}
          bowlerId={inn?.currentBowlerId || "p3"}
        />
      </div>

      <UndoButton
        onUndo={handleUndo}
        disabled={!ballEvents.length}
      />
    </div>
  );
}
