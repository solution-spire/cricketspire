import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { format } from "date-fns";

const statusColors = {
  LIVE: "bg-red-100 text-red-700",
  SCHEDULED: "bg-primary-50 text-primary",
  COMPLETED: "bg-slate-100 text-slate-600",
  INNINGS_BREAK: "bg-secondary/15 text-secondary-700",
};

export function MatchCard({ match }) {
  const inn = match.innings?.[match.currentInningsIndex ?? 0];
  const score = inn
    ? `${inn.totalRuns}/${inn.totalWickets}`
    : null;

  return (
    <Link href={`/matches/${match._id}`}>
      <Card hover className="block">
        <div className="flex items-start justify-between gap-2">
          <span
            className={`rounded-lg px-2 py-0.5 text-xs font-semibold uppercase ${statusColors[match.status] || "bg-slate-100"}`}
          >
            {match.status}
          </span>
          {match.scheduledAt && (
            <span className="text-xs text-muted">
              {format(new Date(match.scheduledAt), "dd MMM")}
            </span>
          )}
        </div>
        <p className="mt-3 font-semibold">
          {match.teamA?.name || "Team A"}{" "}
          <span className="text-muted font-normal">vs</span>{" "}
          {match.teamB?.name || "Team B"}
        </p>
        {score && match.status === "LIVE" && (
          <p className="mt-1 text-lg font-bold text-primary">{score}</p>
        )}
        {match.result?.summary && (
          <p className="mt-1 text-sm text-secondary">{match.result.summary}</p>
        )}
        {match.venue && (
          <p className="mt-2 text-xs text-muted">{match.venue}</p>
        )}
      </Card>
    </Link>
  );
}
