import mongoose from "mongoose";
import { MATCH_STATUS, INNINGS_STATUS } from "@/config/constants";
import { BallEventSchema } from "@/models/BallEvent";

const PlayerInningsSchema = new mongoose.Schema(
  {
    playerId: String,
    name: String,
    runs: { type: Number, default: 0 },
    balls: { type: Number, default: 0 },
    fours: { type: Number, default: 0 },
    sixes: { type: Number, default: 0 },
    strikeRate: { type: Number, default: 0 },
    isOut: { type: Boolean, default: false },
    dismissal: String,
    bowlerId: String,
    fielderId: String,
  },
  { _id: false }
);

const BowlerInningsSchema = new mongoose.Schema(
  {
    playerId: String,
    name: String,
    overs: { type: Number, default: 0 },
    balls: { type: Number, default: 0 },
    maidens: { type: Number, default: 0 },
    runs: { type: Number, default: 0 },
    wickets: { type: Number, default: 0 },
    economy: { type: Number, default: 0 },
  },
  { _id: false }
);

const PartnershipSchema = new mongoose.Schema(
  {
    batsman1Id: String,
    batsman2Id: String,
    runs: { type: Number, default: 0 },
    balls: { type: Number, default: 0 },
  },
  { _id: false }
);

const FallOfWicketSchema = new mongoose.Schema(
  {
    wicket: Number,
    runs: Number,
    over: Number,
    ball: Number,
    playerId: String,
    playerName: String,
  },
  { _id: false }
);

const InningsSchema = new mongoose.Schema(
  {
    battingTeamId: { type: mongoose.Schema.Types.ObjectId, ref: "Team" },
    bowlingTeamId: { type: mongoose.Schema.Types.ObjectId, ref: "Team" },
    status: {
      type: String,
      enum: Object.values(INNINGS_STATUS),
      default: INNINGS_STATUS.NOT_STARTED,
    },
    totalRuns: { type: Number, default: 0 },
    totalWickets: { type: Number, default: 0 },
    totalOvers: { type: Number, default: 0 },
    totalBalls: { type: Number, default: 0 },
    extras: {
      wides: { type: Number, default: 0 },
      noBalls: { type: Number, default: 0 },
      byes: { type: Number, default: 0 },
      legByes: { type: Number, default: 0 },
      penalty: { type: Number, default: 0 },
    },
    runRate: { type: Number, default: 0 },
    requiredRate: { type: Number, default: 0 },
    target: Number,
    strikerId: String,
    nonStrikerId: String,
    currentBowlerId: String,
    batting: [PlayerInningsSchema],
    bowling: [BowlerInningsSchema],
    partnerships: [PartnershipSchema],
    fallOfWickets: [FallOfWicketSchema],
    playingXI: [String],
    bench: [String],
    impactSubstitutions: [
      {
        playerOutId: String,
        playerInId: String,
        over: Number,
        ball: Number,
        at: Date,
      },
    ],
  },
  { _id: false }
);

const MatchSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tournament",
      index: true,
    },
    teamA: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },
    teamB: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },
    venue: String,
    oversLimit: { type: Number, default: 20 },
    status: {
      type: String,
      enum: Object.values(MATCH_STATUS),
      default: MATCH_STATUS.SCHEDULED,
      index: true,
    },
    scheduledAt: Date,
    toss: {
      winnerTeamId: mongoose.Schema.Types.ObjectId,
      decision: { type: String, enum: ["BAT", "BOWL"] },
    },
    currentInningsIndex: { type: Number, default: 0 },
    innings: [InningsSchema],
    ballEvents: { type: [BallEventSchema], default: [] },
    result: {
      winnerTeamId: mongoose.Schema.Types.ObjectId,
      margin: String,
      method: {
        type: String,
        enum: ["RUNS", "WICKETS", "SUPER_OVER", "DLS", "TIE", "ABANDONED"],
      },
      summary: String,
    },
    scorers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    liveViewers: { type: Number, default: 0 },
    socketRoomId: String,
  },
  { timestamps: true }
);

MatchSchema.index({ status: 1, scheduledAt: -1 });
MatchSchema.index({ tournament: 1, status: 1 });
MatchSchema.index({ teamA: 1, teamB: 1 });

export default mongoose.models.Match || mongoose.model("Match", MatchSchema);
