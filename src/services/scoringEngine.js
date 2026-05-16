import { BALL_TYPES, WICKET_TYPES } from "@/config/constants";

function emptyBattingLine(playerId, name = "") {
  return {
    playerId,
    name,
    runs: 0,
    balls: 0,
    fours: 0,
    sixes: 0,
    strikeRate: 0,
    isOut: false,
    dismissal: null,
    bowlerId: null,
    fielderId: null,
  };
}

function emptyBowlerLine(playerId, name = "") {
  return {
    playerId,
    name,
    overs: 0,
    balls: 0,
    maidens: 0,
    runs: 0,
    wickets: 0,
    economy: 0,
  };
}

function getOrCreateBatting(batting, playerId, name) {
  let row = batting.find((b) => b.playerId === playerId);
  if (!row) {
    row = emptyBattingLine(playerId, name);
    batting.push(row);
  }
  return row;
}

function getOrCreateBowler(bowling, playerId, name) {
  let row = bowling.find((b) => b.playerId === playerId);
  if (!row) {
    row = emptyBowlerLine(playerId, name);
    bowling.push(row);
  }
  return row;
}

function formatOvers(totalBalls) {
  const overs = Math.floor(totalBalls / 6);
  const balls = totalBalls % 6;
  return overs + balls / 10;
}

function calcStrikeRate(runs, balls) {
  if (!balls) return 0;
  return Math.round((runs / balls) * 1000) / 10;
}

function calcEconomy(runs, totalBalls) {
  if (!totalBalls) return 0;
  const overs = totalBalls / 6;
  return Math.round((runs / overs) * 100) / 100;
}

function calcRunRate(runs, totalBalls) {
  if (!totalBalls) return 0;
  return Math.round((runs / (totalBalls / 6)) * 100) / 100;
}

function calcRequiredRate(target, currentRuns, ballsRemaining) {
  if (!ballsRemaining || ballsRemaining <= 0) return 0;
  const needed = target - currentRuns;
  if (needed <= 0) return 0;
  return Math.round((needed / (ballsRemaining / 6)) * 100) / 100;
}

function rotateStrike(strikerId, nonStrikerId, runs, isWideOrNoBall) {
  if (isWideOrNoBall) {
    if (runs % 2 === 1) return [nonStrikerId, strikerId];
    return [strikerId, nonStrikerId];
  }
  if (runs % 2 === 1) return [nonStrikerId, strikerId];
  return [strikerId, nonStrikerId];
}

function endOfOverRotate(strikerId, nonStrikerId) {
  return [nonStrikerId, strikerId];
}

export function createBallEventId() {
  return `ball_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function validateBallEvent(event, state) {
  const errors = [];
  if (!event.type) errors.push("Ball type is required");
  if (event.over < 0) errors.push("Invalid over number");
  if (event.ball < 0) errors.push("Invalid ball number");

  const legalBallsInOver = state.legalBallsInCurrentOver ?? 0;
  if (event.legalBall !== false && legalBallsInOver >= 6) {
    errors.push("Over is complete — start a new over");
  }

  return errors;
}

/**
 * Event-sourced scoring: ballEvents[] is the single source of truth.
 * Rebuilds full innings snapshot from immutable events.
 */
export function recalculateFromEvents(ballEvents, inningsConfig = {}) {
  const {
    inningsIndex = 0,
    oversLimit = 20,
    target = null,
    playerNames = {},
    initialStrikerId = null,
    initialNonStrikerId = null,
    initialBowlerId = null,
  } = inningsConfig;

  const events = (ballEvents || []).filter(
    (e) => (e.inningsIndex ?? 0) === inningsIndex
  );

  const batting = [];
  const bowling = [];
  const partnerships = [];
  const fallOfWickets = [];
  const extras = {
    wides: 0,
    noBalls: 0,
    byes: 0,
    legByes: 0,
    penalty: 0,
  };

  let totalRuns = 0;
  let totalWickets = 0;
  let legalBalls = 0;
  let currentOver = 0;
  let ballInOver = 0;
  let legalBallsInCurrentOver = 0;

  let strikerId = initialStrikerId;
  let nonStrikerId = initialNonStrikerId;
  let currentBowlerId = initialBowlerId;

  let partnershipRuns = 0;
  let partnershipBalls = 0;
  let partnershipB1 = strikerId;
  let partnershipB2 = nonStrikerId;

  function nameFor(id) {
    return playerNames[id] || id || "";
  }

  function recordPartnershipBreak() {
    if (partnershipB1 && partnershipB2 && (partnershipRuns > 0 || partnershipBalls > 0)) {
      partnerships.push({
        batsman1Id: partnershipB1,
        batsman2Id: partnershipB2,
        runs: partnershipRuns,
        balls: partnershipBalls,
      });
    }
    partnershipRuns = 0;
    partnershipBalls = 0;
  }

  for (const event of events) {
    const isWide = event.type === BALL_TYPES.WIDE;
    const isNoBall = event.type === BALL_TYPES.NO_BALL;
    const isBye = event.type === BALL_TYPES.BYE;
    const isLegBye = event.type === BALL_TYPES.LEG_BYE;
    const isWicket = event.type === BALL_TYPES.WICKET;
    const isPenalty = event.type === BALL_TYPES.PENALTY;
    const isLegal = event.legalBall !== false && !isWide && !isNoBall;

    if (event.bowlerId) currentBowlerId = event.bowlerId;
    if (event.batsmanId) strikerId = event.batsmanId;
    if (event.nonStrikerId) nonStrikerId = event.nonStrikerId;

    const runsOnBat = isBye || isLegBye || isWide || isNoBall ? 0 : event.runs || 0;
    const extraRuns = event.extraRuns || 0;
    const penaltyRuns = event.penaltyRuns || 0;
    const totalOnBall =
      (event.runs || 0) + extraRuns + penaltyRuns + (isWide || isNoBall ? 1 : 0);

    totalRuns += totalOnBall;

    if (isWide) extras.wides += 1 + (event.runs || 0) + extraRuns;
    if (isNoBall) extras.noBalls += 1 + extraRuns;
    if (isBye) extras.byes += (event.runs || 0) + extraRuns;
    if (isLegBye) extras.legByes += (event.runs || 0) + extraRuns;
    if (isPenalty) extras.penalty += penaltyRuns || event.runs || 0;

    if (currentBowlerId) {
      const bowler = getOrCreateBowler(bowling, currentBowlerId, nameFor(currentBowlerId));
      bowler.runs += totalOnBall;
      if (isWicket && event.wicketType !== WICKET_TYPES.RUN_OUT) {
        bowler.wickets += 1;
      }
    }

    if (strikerId && !isWide && !isNoBall && !isBye && !isLegBye) {
      const bat = getOrCreateBatting(batting, strikerId, nameFor(strikerId));
      bat.runs += runsOnBat;
      if (isLegal) bat.balls += 1;
      if (event.isBoundary && runsOnBat === 4) bat.fours += 1;
      if (event.isSix || runsOnBat === 6) bat.sixes += 1;
      bat.strikeRate = calcStrikeRate(bat.runs, bat.balls);
    } else if (strikerId && (isBye || isLegBye) && isLegal) {
      const bat = getOrCreateBatting(batting, strikerId, nameFor(strikerId));
      bat.balls += 1;
      bat.strikeRate = calcStrikeRate(bat.runs, bat.balls);
    }

    if (isLegal) {
      legalBalls += 1;
      legalBallsInCurrentOver += 1;
      ballInOver += 1;
      partnershipBalls += 1;
    }

    partnershipRuns += totalOnBall;

    if (isWicket) {
      totalWickets += 1;
      const dismissedId = event.dismissedPlayerId || strikerId;
      if (dismissedId) {
        const bat = getOrCreateBatting(batting, dismissedId, nameFor(dismissedId));
        bat.isOut = true;
        bat.dismissal = event.wicketType || "OUT";
        bat.bowlerId = event.bowlerId || currentBowlerId;
        bat.fielderId = event.fielderId || null;
      }
      fallOfWickets.push({
        wicket: totalWickets,
        runs: totalRuns,
        over: event.over,
        ball: event.ball,
        playerId: dismissedId,
        playerName: nameFor(dismissedId),
      });
      recordPartnershipBreak();
      partnershipB1 = null;
      partnershipB2 = nonStrikerId;
    }

    const rotateRuns =
      isWide || isNoBall ? (event.runs || 0) + (isWide || isNoBall ? 1 : 0) : runsOnBat;
    if (!isWicket) {
      [strikerId, nonStrikerId] = rotateStrike(
        strikerId,
        nonStrikerId,
        rotateRuns,
        isWide || isNoBall
      );
    }

    if (isLegal && legalBallsInCurrentOver >= 6) {
      [strikerId, nonStrikerId] = endOfOverRotate(strikerId, nonStrikerId);
      currentOver += 1;
      ballInOver = 0;
      legalBallsInCurrentOver = 0;

      if (currentBowlerId) {
        const bowler = getOrCreateBowler(bowling, currentBowlerId, nameFor(currentBowlerId));
        const overRuns = bowler.runs;
        const prevOverStart = (currentOver - 1) * 6;
        const ballsThisOver = legalBalls - prevOverStart;
        if (ballsThisOver >= 6) {
          const overRunCount = totalOnBall;
          void overRunCount;
        }
        bowler.balls = legalBalls - Math.floor(legalBalls / 6) * 6 + Math.floor(legalBalls / 6) * 6;
      }
    }

    event.over = event.over ?? currentOver;
    event.ball = event.ball ?? ballInOver;
  }

  for (const b of batting) {
    b.strikeRate = calcStrikeRate(b.runs, b.balls);
  }

  for (const bw of bowling) {
    const bowlerLegalBalls = events.filter(
      (e) => e.bowlerId === bw.playerId && e.legalBall !== false && e.type !== BALL_TYPES.WIDE && e.type !== BALL_TYPES.NO_BALL
    ).length;
    bw.balls = bowlerLegalBalls;
    bw.overs = formatOvers(bowlerLegalBalls);
    bw.economy = calcEconomy(bw.runs, bowlerLegalBalls);
  }

  if (partnershipB1 && partnershipB2) {
    partnerships.push({
      batsman1Id: partnershipB1,
      batsman2Id: partnershipB2,
      runs: partnershipRuns,
      balls: partnershipBalls,
    });
  }

  const maxBalls = oversLimit * 6;
  const ballsRemaining = Math.max(0, maxBalls - legalBalls);
  const runRate = calcRunRate(totalRuns, legalBalls);
  const requiredRate =
    target != null
      ? calcRequiredRate(target, totalRuns, ballsRemaining)
      : 0;

  return {
    totalRuns,
    totalWickets,
    totalOvers: formatOvers(legalBalls),
    totalBalls: legalBalls,
    extras,
    runRate,
    requiredRate,
    target,
    strikerId,
    nonStrikerId,
    currentBowlerId,
    batting,
    bowling,
    partnerships,
    fallOfWickets,
    currentOver,
    ballInOver: legalBallsInCurrentOver,
    legalBallsInCurrentOver,
    isInningsComplete:
      totalWickets >= 10 || legalBalls >= maxBalls,
  };
}

export function addBallEvent(ballEvents, event, inningsConfig) {
  const state = recalculateFromEvents(ballEvents, inningsConfig);
  const errors = validateBallEvent(event, state);
  if (errors.length) {
    return { success: false, errors, ballEvents, state };
  }

  const newEvent = {
    id: event.id || createBallEventId(),
    inningsIndex: event.inningsIndex ?? 0,
    over: event.over ?? state.currentOver,
    ball: event.ball ?? state.ballInOver + 1,
    legalBall: event.legalBall !== false,
    type: event.type,
    runs: event.runs ?? 0,
    batsmanId: event.batsmanId,
    nonStrikerId: event.nonStrikerId,
    bowlerId: event.bowlerId,
    wicketType: event.wicketType,
    dismissedPlayerId: event.dismissedPlayerId,
    fielderId: event.fielderId,
    isBoundary: event.isBoundary ?? false,
    isSix: event.isSix ?? false,
    extraRuns: event.extraRuns ?? 0,
    penaltyRuns: event.penaltyRuns ?? 0,
    notes: event.notes,
    timestamp: new Date().toISOString(),
  };

  const updatedEvents = [...(ballEvents || []), newEvent];
  const newState = recalculateFromEvents(updatedEvents, inningsConfig);

  return {
    success: true,
    ballEvents: updatedEvents,
    event: newEvent,
    state: newState,
  };
}

export function undoLastBallEvent(ballEvents, inningsConfig) {
  if (!ballEvents?.length) {
    return { success: false, message: "No events to undo", ballEvents: [], state: null };
  }

  const inningsIndex = inningsConfig?.inningsIndex ?? 0;
  let lastIdx = -1;
  for (let i = ballEvents.length - 1; i >= 0; i--) {
    if ((ballEvents[i].inningsIndex ?? 0) === inningsIndex) {
      lastIdx = i;
      break;
    }
  }

  if (lastIdx === -1) {
    return { success: false, message: "No events in this innings", ballEvents, state: null };
  }

  const updatedEvents = ballEvents.filter((_, i) => i !== lastIdx);
  const state = recalculateFromEvents(updatedEvents, inningsConfig);

  return {
    success: true,
    ballEvents: updatedEvents,
    removedEvent: ballEvents[lastIdx],
    state,
  };
}

export function buildScorecard(ballEvents, inningsConfig, teamNames = {}) {
  const innings = recalculateFromEvents(ballEvents, inningsConfig);
  const totalExtras =
    innings.extras.wides +
    innings.extras.noBalls +
    innings.extras.byes +
    innings.extras.legByes +
    innings.extras.penalty;

  return {
    teamName: teamNames.batting || "Batting",
    innings: {
      ...innings,
      extrasTotal: totalExtras,
      scoreDisplay: `${innings.totalRuns}/${innings.totalWickets}`,
      oversDisplay: innings.totalOvers,
    },
    battingTable: innings.batting.sort((a, b) => b.runs - a.runs),
    bowlingTable: innings.bowling.sort((a, b) => b.wickets - a.wickets || a.economy - b.economy),
    partnerships: innings.partnerships,
    fallOfWickets: innings.fallOfWickets,
  };
}

export default {
  recalculateFromEvents,
  addBallEvent,
  undoLastBallEvent,
  buildScorecard,
  createBallEventId,
  validateBallEvent,
};
