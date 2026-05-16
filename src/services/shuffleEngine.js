/**
 * Snake-draft team balancing for club auto-shuffle.
 */

export function snakeDraft(players, teamCount = 2) {
  const sorted = [...players].sort(
    (a, b) => (b.rating ?? b.internalRating ?? 50) - (a.rating ?? a.internalRating ?? 50)
  );

  const teams = Array.from({ length: teamCount }, () => ({
    players: [],
    totalRating: 0,
  }));

  let direction = 1;
  let teamIndex = 0;

  for (const player of sorted) {
    const rating = player.rating ?? player.internalRating ?? 50;
    teams[teamIndex].players.push(player);
    teams[teamIndex].totalRating += rating;

    if (direction === 1) {
      if (teamIndex === teamCount - 1) direction = -1;
      else teamIndex += 1;
    } else {
      if (teamIndex === 0) direction = 1;
      else teamIndex -= 1;
    }
  }

  return teams;
}

export function validateTeamBalance(teams, maxDiff = 15) {
  const ratings = teams.map((t) => t.totalRating);
  const max = Math.max(...ratings);
  const min = Math.min(...ratings);
  const balanced = max - min <= maxDiff;

  return {
    balanced,
    diff: max - min,
    teams,
    message: balanced
      ? "Teams are balanced"
      : `Rating gap ${max - min} exceeds threshold ${maxDiff}`,
  };
}

export function autoShuffleCheckedIn(members, teamCount = 2) {
  const checkedIn = members.filter(
    (m) => m.checkedIn || m.weeklyCheckIns?.some((c) => c.checkedInAt)
  );

  const players = checkedIn.map((m) => ({
    userId: m.user?._id || m.user,
    rating: m.internalRating ?? 50,
    ...m,
  }));

  const teams = snakeDraft(players, teamCount);
  return validateTeamBalance(teams);
}

export default { snakeDraft, validateTeamBalance, autoShuffleCheckedIn };
