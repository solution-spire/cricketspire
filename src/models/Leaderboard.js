import mongoose from "mongoose";

const LeaderboardEntrySchema = new mongoose.Schema(
  {
    player: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PlayerProfile",
      required: true,
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    rank: { type: Number, default: 0 },
    points: { type: Number, default: 0 },
    runs: { type: Number, default: 0 },
    wickets: { type: Number, default: 0 },
    strikeRate: { type: Number, default: 0 },
    economy: { type: Number, default: 0 },
    matches: { type: Number, default: 0 },
  },
  { _id: false }
);

const LeaderboardSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["GLOBAL", "CLUB", "TOURNAMENT", "BATTING", "BOWLING"],
      required: true,
      index: true,
    },
    club: { type: mongoose.Schema.Types.ObjectId, ref: "Club", index: true },
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tournament",
      index: true,
    },
    season: { type: String, default: "2026" },
    entries: [LeaderboardEntrySchema],
    lastUpdatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

LeaderboardSchema.index({ type: 1, club: 1, tournament: 1, season: 1 });

export default mongoose.models.Leaderboard ||
  mongoose.model("Leaderboard", LeaderboardSchema);
