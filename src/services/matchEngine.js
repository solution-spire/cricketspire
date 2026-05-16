import { MATCH_STATUS, INNINGS_STATUS } from "@/config/constants";
import { recalculateFromEvents } from "@/services/scoringEngine";

export function initializeMatchTeams(teamA, teamB, oversLimit = 20) {
  return {
    teamA: { id: teamA._id?.toString() || teamA.id, name: teamA.name },
    teamB: { id: teamB._id?.toString() || teamB.id, name: teamB.name },
    oversLimit,
    status: MATCH_STATUS.SCHEDULED,
    currentInningsIndex: 0,
    innings: [],
    ballEvents: [],
    toss: null,
    result: null,
  };
}

export function recordToss(match, winnerTeamId, decision) {
  return {
    ...match,
    status: MATCH_STATUS.TOSS,
    toss: { winnerTeamId, decision },
  };
}

export function createInnings(battingTeamId, bowlingTeamId, playingXI = [], bench = []) {
  return {
    battingTeamId,
    bowlingTeamId,
    status: INNINGS_STATUS.NOT_STARTED,
    totalRuns: 0,
    totalWickets: 0,
    totalOvers: 0,
    totalBalls: 0,
    extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0, penalty: 0 },
    runRate: 0,
    requiredRate: 0,
    target: null,
    strikerId: null,
    nonStrikerId: null,
    currentBowlerId: null,
    batting: [],
    bowling: [],
    partnerships: [],
    fallOfWickets: [],
    playingXI,
    bench,
    impactSubstitutions: [],
  };
}

export function startMatch(match, { strikerId, nonStrikerId, bowlerId, battingTeamId, bowlingTeamId, playingXI, bench }) {
  const innings = createInnings(battingTeamId, bowlingTeamId, playingXI, bench);
  innings.status = INNINGS_STATUS.IN_PROGRESS;
  innings.strikerId = strikerId;
  innings.nonStrikerId = nonStrikerId;
  innings.currentBowlerId = bowlerId;

  return {
    ...match,
    status: MATCH_STATUS.LIVE,
    currentInningsIndex: 0,
    innings: [innings],
    ballEvents: match.ballEvents || [],
  };
}

export function applyScoringStateToInnings(innings, scoringState) {
  return {
    ...innings,
    totalRuns: scoringState.totalRuns,
    totalWickets: scoringState.totalWickets,
    totalOvers: scoringState.totalOvers,
    totalBalls: scoringState.totalBalls,
    extras: scoringState.extras,
    runRate: scoringState.runRate,
    requiredRate: scoringState.requiredRate,
    strikerId: scoringState.strikerId,
    nonStrikerId: scoringState.nonStrikerId,
    currentBowlerId: scoringState.currentBowlerId,
    batting: scoringState.batting,
    bowling: scoringState.bowling,
    partnerships: scoringState.partnerships,
    fallOfWickets: scoringState.fallOfWickets,
    status: scoringState.isInningsComplete
      ? INNINGS_STATUS.COMPLETED
      : INNINGS_STATUS.IN_PROGRESS,
  };
}

export function syncMatchFromBallEvents(match, playerNames = {}) {
  const idx = match.currentInningsIndex ?? 0;
  const innings = match.innings[idx];
  if (!innings) return match;

  const target =
    idx === 1 && match.innings[0]
      ? (match.innings[0].totalRuns || 0) + 1
      : innings.target;

  const scoringState = recalculateFromEvents(match.ballEvents || [], {
    inningsIndex: idx,
    oversLimit: match.oversLimit || 20,
    target,
    playerNames,
    initialStrikerId: innings.strikerId,
    initialNonStrikerId: innings.nonStrikerId,
    initialBowlerId: innings.currentBowlerId,
  });

  const updatedInnings = [...match.innings];
  updatedInnings[idx] = applyScoringStateToInnings(innings, scoringState);

  return { ...match, innings: updatedInnings };
}

export function startSecondInnings(match, opts) {
  const firstInnings = match.innings[0];
  const target = (firstInnings?.totalRuns || 0) + 1;

  const innings = createInnings(
    opts.battingTeamId,
    opts.bowlingTeamId,
    opts.playingXI,
    opts.bench
  );
  innings.status = INNINGS_STATUS.IN_PROGRESS;
  innings.target = target;
  innings.strikerId = opts.strikerId;
  innings.nonStrikerId = opts.nonStrikerId;
  innings.currentBowlerId = opts.bowlerId;

  return {
    ...match,
    status: MATCH_STATUS.LIVE,
    currentInningsIndex: 1,
    innings: [...match.innings, innings],
  };
}

export function endInnings(match) {
  const idx = match.currentInningsIndex ?? 0;
  const updated = syncMatchFromBallEvents(match);
  const innings = [...updated.innings];
  if (innings[idx]) {
    innings[idx] = { ...innings[idx], status: INNINGS_STATUS.COMPLETED };
  }

  if (idx === 0) {
    return {
      ...updated,
      innings,
      status: MATCH_STATUS.INNINGS_BREAK,
    };
  }

  return calculateMatchResult({ ...updated, innings });
}

export function calculateMatchResult(match) {
  const [inn1, inn2] = match.innings;
  if (!inn1 || !inn2) {
    return { ...match, status: MATCH_STATUS.COMPLETED };
  }

  const runs1 = inn1.totalRuns || 0;
  const runs2 = inn2.totalRuns || 0;
  const wkts2 = inn2.totalWickets || 0;
  const maxWkts = 10;

  let winnerTeamId = null;
  let margin = "";
  let method = "RUNS";

  if (runs2 > runs1) {
    winnerTeamId = inn2.battingTeamId;
    const wicketsLeft = maxWkts - wkts2;
    margin = `${wicketsLeft} wicket${wicketsLeft !== 1 ? "s" : ""}`;
    method = "WICKETS";
  } else if (runs1 > runs2) {
    winnerTeamId = inn1.battingTeamId;
    const diff = runs1 - runs2;
    margin = `${diff} run${diff !== 1 ? "s" : ""}`;
    method = "RUNS";
  } else {
    method = "TIE";
    margin = "Match tied";
  }

  const teamAId = match.teamA?.toString?.() || match.teamA;
  const winnerName =
    winnerTeamId?.toString() === teamAId?.toString() ? "Team A" : "Team B";

  return {
    ...match,
    status: MATCH_STATUS.COMPLETED,
    result: {
      winnerTeamId,
      margin,
      method,
      summary:
        method === "TIE"
          ? "Match tied"
          : `${winnerName} won by ${margin}`,
    },
  };
}

export function canStartSecondInnings(match) {
  return (
    match.innings?.length === 1 &&
    match.innings[0]?.status === INNINGS_STATUS.COMPLETED
  );
}

export function getMatchSummary(match, teamAName, teamBName) {
  const synced = syncMatchFromBallEvents(match);
  const idx = synced.currentInningsIndex ?? 0;
  const current = synced.innings[idx];

  return {
    status: synced.status,
    currentInningsIndex: idx,
    score:
      current != null
        ? `${current.totalRuns}/${current.totalWickets} (${current.totalOvers})`
        : "Not started",
    runRate: current?.runRate ?? 0,
    requiredRate: current?.requiredRate ?? 0,
    target: current?.target,
    teamAName,
    teamBName,
    result: synced.result,
  };
}

export default {
  initializeMatchTeams,
  recordToss,
  startMatch,
  syncMatchFromBallEvents,
  startSecondInnings,
  endInnings,
  calculateMatchResult,
  canStartSecondInnings,
  getMatchSummary,
};
