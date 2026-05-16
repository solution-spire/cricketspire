"use client";

import { create } from "zustand";
import {
  addBallEvent,
  undoLastBallEvent,
  recalculateFromEvents,
  buildScorecard,
} from "@/services/scoringEngine";
import { syncMatchFromBallEvents } from "@/services/matchEngine";

const initialState = {
  matchId: null,
  matchMeta: null,
  ballEvents: [],
  currentInningsIndex: 0,
  oversLimit: 20,
  playerNames: {},
  inningsSnapshot: null,
  scorecard: null,
  undoStack: [],
  isLoading: false,
  error: null,
};

export const useScoringStore = create((set, get) => ({
  ...initialState,

  hydrateFromMatch: (match, playerNames = {}) => {
    const idx = match.currentInningsIndex ?? 0;
    const innings = match.innings?.[idx];
    const target =
      idx === 1 && match.innings?.[0]
        ? (match.innings[0].totalRuns || 0) + 1
        : innings?.target;

    const state = recalculateFromEvents(match.ballEvents || [], {
      inningsIndex: idx,
      oversLimit: match.oversLimit || 20,
      target,
      playerNames,
      initialStrikerId: innings?.strikerId,
      initialNonStrikerId: innings?.nonStrikerId,
      initialBowlerId: innings?.currentBowlerId,
    });

    const scorecard = buildScorecard(match.ballEvents || [], {
      inningsIndex: idx,
      oversLimit: match.oversLimit || 20,
      target,
      playerNames,
    });

    set({
      matchId: match._id || match.id,
      matchMeta: match,
      ballEvents: match.ballEvents || [],
      currentInningsIndex: idx,
      oversLimit: match.oversLimit || 20,
      playerNames,
      inningsSnapshot: state,
      scorecard,
      undoStack: [],
      error: null,
    });
  },

  setPlayers: (playerNames) => {
    const { ballEvents, currentInningsIndex, oversLimit, matchMeta } = get();
    const innings = matchMeta?.innings?.[currentInningsIndex];
    const target =
      currentInningsIndex === 1 && matchMeta?.innings?.[0]
        ? (matchMeta.innings[0].totalRuns || 0) + 1
        : innings?.target;

    const state = recalculateFromEvents(ballEvents, {
      inningsIndex: currentInningsIndex,
      oversLimit,
      target,
      playerNames,
    });

    set({ playerNames, inningsSnapshot: state });
  },

  recordBall: (event) => {
    const {
      ballEvents,
      currentInningsIndex,
      oversLimit,
      playerNames,
      matchMeta,
      undoStack,
    } = get();

    const innings = matchMeta?.innings?.[currentInningsIndex];
    const target =
      currentInningsIndex === 1 && matchMeta?.innings?.[0]
        ? (matchMeta.innings[0].totalRuns || 0) + 1
        : innings?.target;

    const result = addBallEvent(ballEvents, {
      ...event,
      inningsIndex: currentInningsIndex,
    }, {
      inningsIndex: currentInningsIndex,
      oversLimit,
      target,
      playerNames,
      initialStrikerId: innings?.strikerId,
      initialNonStrikerId: innings?.nonStrikerId,
      initialBowlerId: innings?.currentBowlerId,
    });

    if (!result.success) {
      set({ error: result.errors?.join(", ") || "Invalid ball" });
      return result;
    }

    const scorecard = buildScorecard(result.ballEvents, {
      inningsIndex: currentInningsIndex,
      oversLimit,
      target,
      playerNames,
    });

    let syncedMeta = matchMeta;
    if (matchMeta) {
      syncedMeta = syncMatchFromBallEvents(
        { ...matchMeta, ballEvents: result.ballEvents },
        playerNames
      );
    }

    set({
      ballEvents: result.ballEvents,
      inningsSnapshot: result.state,
      scorecard,
      matchMeta: syncedMeta,
      undoStack: [...undoStack, result.event],
      error: null,
    });

    return result;
  },

  undo: () => {
    const {
      ballEvents,
      currentInningsIndex,
      oversLimit,
      playerNames,
      matchMeta,
      undoStack,
    } = get();

    const innings = matchMeta?.innings?.[currentInningsIndex];
    const target =
      currentInningsIndex === 1 && matchMeta?.innings?.[0]
        ? (matchMeta.innings[0].totalRuns || 0) + 1
        : innings?.target;

    const result = undoLastBallEvent(ballEvents, {
      inningsIndex: currentInningsIndex,
      oversLimit,
      target,
      playerNames,
    });

    if (!result.success) {
      set({ error: result.message });
      return result;
    }

    const scorecard = buildScorecard(result.ballEvents, {
      inningsIndex: currentInningsIndex,
      oversLimit,
      target,
      playerNames,
    });

    let syncedMeta = matchMeta;
    if (matchMeta) {
      syncedMeta = syncMatchFromBallEvents(
        { ...matchMeta, ballEvents: result.ballEvents },
        playerNames
      );
    }

    set({
      ballEvents: result.ballEvents,
      inningsSnapshot: result.state,
      scorecard,
      matchMeta: syncedMeta,
      undoStack: undoStack.slice(0, -1),
      error: null,
    });

    return result;
  },

  setInningsIndex: (index) => {
    const { ballEvents, oversLimit, playerNames, matchMeta } = get();
    const innings = matchMeta?.innings?.[index];
    const target =
      index === 1 && matchMeta?.innings?.[0]
        ? (matchMeta.innings[0].totalRuns || 0) + 1
        : innings?.target;

    const state = recalculateFromEvents(ballEvents, {
      inningsIndex: index,
      oversLimit,
      target,
      playerNames,
    });

    set({ currentInningsIndex: index, inningsSnapshot: state });
  },

  setLoading: (isLoading) => set({ isLoading }),
  clearError: () => set({ error: null }),
  reset: () => set(initialState),
}));

export default useScoringStore;
