export function PointsTable({ entries, teams = [] }) {
  const teamMap = Object.fromEntries(
    teams.map((t) => [t._id?.toString(), t])
  );

  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-background text-left text-xs uppercase text-muted">
            <th className="px-4 py-3">#</th>
            <th className="px-4 py-3">Team</th>
            <th className="px-4 py-3">P</th>
            <th className="px-4 py-3">W</th>
            <th className="px-4 py-3">L</th>
            <th className="px-4 py-3">Pts</th>
            <th className="px-4 py-3">NRR</th>
          </tr>
        </thead>
        <tbody>
          {entries?.map((row, i) => {
            const team =
              teamMap[row.team?.toString?.() || row.team] ||
              row.team;
            return (
              <tr
                key={i}
                className={`border-b border-border/60 ${row.qualified ? "bg-primary-50/50" : ""}`}
              >
                <td className="px-4 py-3 font-medium">{row.rank ?? i + 1}</td>
                <td className="px-4 py-3 font-semibold">
                  {team?.name || "Team"}
                </td>
                <td className="px-4 py-3">{row.played ?? 0}</td>
                <td className="px-4 py-3">{row.won ?? 0}</td>
                <td className="px-4 py-3">{row.lost ?? 0}</td>
                <td className="px-4 py-3 font-bold text-primary">
                  {row.points ?? 0}
                </td>
                <td className="px-4 py-3">{(row.nrr ?? 0).toFixed(3)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
