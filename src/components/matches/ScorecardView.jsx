"use client";

import { Card } from "@/components/ui/Card";
import { buildScorecard } from "@/services/scoringEngine";

export function ScorecardView({ match }) {
  const idx = match.currentInningsIndex ?? 0;
  const innings = match.innings?.[idx];
  const target =
    idx === 1 && match.innings?.[0]
      ? (match.innings[0].totalRuns || 0) + 1
      : innings?.target;

  const card = buildScorecard(match.ballEvents || [], {
    inningsIndex: idx,
    oversLimit: match.oversLimit || 20,
    target,
  });

  return (
    <div className="space-y-4">
      <Card>
        <h3 className="font-semibold">Batting</h3>
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="text-left text-muted">
              <th className="pb-2">Batsman</th>
              <th>R</th>
              <th>B</th>
              <th>SR</th>
            </tr>
          </thead>
          <tbody>
            {card.battingTable.map((b, i) => (
              <tr key={i} className="border-t border-border/60">
                <td className="py-2">
                  {b.name || b.playerId}
                  {b.isOut && (
                    <span className="ml-1 text-xs text-muted"> {b.dismissal}</span>
                  )}
                </td>
                <td>{b.runs}</td>
                <td>{b.balls}</td>
                <td>{b.strikeRate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card>
        <h3 className="font-semibold">Bowling</h3>
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="text-left text-muted">
              <th className="pb-2">Bowler</th>
              <th>O</th>
              <th>R</th>
              <th>W</th>
              <th>Econ</th>
            </tr>
          </thead>
          <tbody>
            {card.bowlingTable.map((b, i) => (
              <tr key={i} className="border-t border-border/60">
                <td className="py-2">{b.name || b.playerId}</td>
                <td>{b.overs}</td>
                <td>{b.runs}</td>
                <td>{b.wickets}</td>
                <td>{b.economy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
