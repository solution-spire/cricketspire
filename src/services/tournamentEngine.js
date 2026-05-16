/**
 * Tournament points table, NRR, and qualification logic.
 */

export function calculateNRR(runsFor, oversFaced, runsAgainst, oversBowled) {
  if (!oversFaced || !oversBowled) return 0;
  const runRateFor = runsFor / oversFaced;
  const runRateAgainst = runsAgainst / oversBowled;
  return Math.round((runRateFor - runRateAgainst) * 1000) / 1000;
}

export function oversToDecimal(overs) {
  if (typeof overs === "number") {
    const whole = Math.floor(overs);
    const balls = Math.round((overs - whole) * 10);
    return whole + balls / 6;
  }
  return overs;
}

export function updatePointsTableEntry(entry, matchResult, teamId, isTeamA) {
  const updated = { ...entry };
  updated.played = (updated.played || 0) + 1;

  const { winnerTeamId, method, runsFor, runsAgainst, oversFaced, oversBowled, points } =
    matchResult;

  updated.runsFor = (updated.runsFor || 0) + (runsFor || 0);
  updated.runsAgainst = (updated.runsAgainst || 0) + (runsAgainst || 0);
  updated.oversFaced = (updated.oversFaced || 0) + oversToDecimal(oversFaced || 0);
  updated.oversBowled = (updated.oversBowled || 0) + oversToDecimal(oversBowled || 0);

  const tid = teamId?.toString();
  const winner = winnerTeamId?.toString();

  if (method === "ABANDONED" || method === "NO_RESULT") {
    updated.noResult = (updated.noResult || 0) + 1;
    updated.points = (updated.points || 0) + (points?.nr ?? 1);
  } else if (winner === tid) {
    updated.won = (updated.won || 0) + 1;
    updated.points = (updated.points || 0) + (points?.win ?? 2);
  } else if (method === "TIE") {
    updated.tied = (updated.tied || 0) + 1;
    updated.points = (updated.points || 0) + (points?.tie ?? 1);
  } else {
    updated.lost = (updated.lost || 0) + 1;
    updated.points = (updated.points || 0) + (points?.loss ?? 0);
  }

  updated.nrr = calculateNRR(
    updated.runsFor,
    updated.oversFaced,
    updated.runsAgainst,
    updated.oversBowled
  );

  return updated;
}

export function sortPointsTable(entries) {
  return [...entries].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.nrr !== a.nrr) return b.nrr - a.nrr;
    return (b.won || 0) - (a.won || 0);
  });
}

export function applyQualification(entries, qualifyCount = 4) {
  const sorted = sortPointsTable(entries);
  return sorted.map((e, i) => ({
    ...e,
    rank: i + 1,
    qualified: i < qualifyCount,
  }));
}

export function getKnockoutBracket(qualifiedTeams, format = "KNOCKOUT") {
  const teams = qualifiedTeams.filter((t) => t.qualified);
  const n = teams.length;
  if (n < 2) return [];

  const rounds = [];
  let current = teams.map((t) => ({ team: t.team, seed: t.rank }));

  while (current.length > 1) {
    const pairs = [];
    for (let i = 0; i < current.length / 2; i++) {
      pairs.push({
        teamA: current[i],
        teamB: current[current.length - 1 - i],
        stage:
          current.length === 2
            ? "FINAL"
            : current.length === 4
              ? "SEMI_FINAL"
              : current.length === 8
                ? "QUARTER_FINAL"
                : "KNOCKOUT",
      });
    }
    rounds.push(pairs);
    current = pairs.map((_, i) => ({ team: null, seed: i + 1 }));
  }

  return rounds;
}

export function iplStyleGroups(teams, groupAIds = [], groupBIds = []) {
  const groupA = teams.filter((t) =>
    groupAIds.includes(t._id?.toString() || t.id)
  );
  const groupB = teams.filter((t) =>
    groupBIds.includes(t._id?.toString() || t.id)
  );
  return { A: groupA, B: groupB };
}

export default {
  calculateNRR,
  updatePointsTableEntry,
  sortPointsTable,
  applyQualification,
  getKnockoutBracket,
  iplStyleGroups,
};
