import mongoose from "mongoose";

const StatsSchema = new mongoose.Schema(
  {
    matches: { type: Number, default: 0 },
    innings: { type: Number, default: 0 },
    runs: { type: Number, default: 0 },
    ballsFaced: { type: Number, default: 0 },
    notOuts: { type: Number, default: 0 },
    highestScore: { type: Number, default: 0 },
    fifties: { type: Number, default: 0 },
    hundreds: { type: Number, default: 0 },
    strikeRate: { type: Number, default: 0 },
    wickets: { type: Number, default: 0 },
    ballsBowled: { type: Number, default: 0 },
    runsConceded: { type: Number, default: 0 },
    economy: { type: Number, default: 0 },
    bestBowling: { type: String, default: "0/0" },
    catches: { type: Number, default: 0 },
    stumpings: { type: Number, default: 0 },
  },
  { _id: false }
);

const PlayerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    displayName: { type: String, required: true, trim: true },
    battingStyle: {
      type: String,
      enum: ["RIGHT_HAND", "LEFT_HAND"],
      default: "RIGHT_HAND",
    },
    bowlingStyle: {
      type: String,
      enum: [
        "RIGHT_ARM_FAST",
        "RIGHT_ARM_MEDIUM",
        "RIGHT_ARM_SPIN",
        "LEFT_ARM_FAST",
        "LEFT_ARM_MEDIUM",
        "LEFT_ARM_SPIN",
        "NONE",
      ],
      default: "NONE",
    },
    playerRole: {
      type: String,
      enum: ["BATSMAN", "BOWLER", "ALL_ROUNDER", "WK"],
      default: "ALL_ROUNDER",
    },
    rating: { type: Number, default: 50, min: 0, max: 100 },
    stats: { type: StatsSchema, default: () => ({}) },
    achievements: [
      {
        title: String,
        description: String,
        earnedAt: { type: Date, default: Date.now },
      },
    ],
    recentForm: [{ type: Number }],
    matchHistory: [
      {
        match: { type: mongoose.Schema.Types.ObjectId, ref: "Match" },
        runs: Number,
        wickets: Number,
        date: Date,
      },
    ],
    globalRank: { type: Number, default: 0 },
    clubRank: { type: Number, default: 0 },
  },
  { timestamps: true }
);

PlayerProfileSchema.index({ rating: -1 });
PlayerProfileSchema.index({ "stats.runs": -1 });
PlayerProfileSchema.index({ globalRank: 1 });

export default mongoose.models.PlayerProfile ||
  mongoose.model("PlayerProfile", PlayerProfileSchema);
