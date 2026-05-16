import mongoose from "mongoose";
import {
  TOURNAMENT_FORMATS,
  TOURNAMENT_STAGES,
} from "@/config/constants";

const PointsTableEntrySchema = new mongoose.Schema(
  {
    team: { type: mongoose.Schema.Types.ObjectId, ref: "Team", required: true },
    group: { type: String, default: "A" },
    played: { type: Number, default: 0 },
    won: { type: Number, default: 0 },
    lost: { type: Number, default: 0 },
    tied: { type: Number, default: 0 },
    noResult: { type: Number, default: 0 },
    points: { type: Number, default: 0 },
    runsFor: { type: Number, default: 0 },
    oversFaced: { type: Number, default: 0 },
    runsAgainst: { type: Number, default: 0 },
    oversBowled: { type: Number, default: 0 },
    nrr: { type: Number, default: 0 },
    qualified: { type: Boolean, default: false },
  },
  { _id: false }
);

const TournamentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, default: "" },
    format: {
      type: String,
      enum: Object.values(TOURNAMENT_FORMATS),
      default: TOURNAMENT_FORMATS.LEAGUE,
    },
    stage: {
      type: String,
      enum: Object.values(TOURNAMENT_STAGES),
      default: TOURNAMENT_STAGES.GROUP,
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    teams: [{ type: mongoose.Schema.Types.ObjectId, ref: "Team" }],
    groups: {
      A: [{ type: mongoose.Schema.Types.ObjectId, ref: "Team" }],
      B: [{ type: mongoose.Schema.Types.ObjectId, ref: "Team" }],
    },
    matches: [{ type: mongoose.Schema.Types.ObjectId, ref: "Match" }],
    pointsTable: [PointsTableEntrySchema],
    settings: {
      oversPerInnings: { type: Number, default: 20 },
      pointsWin: { type: Number, default: 2 },
      pointsTie: { type: Number, default: 1 },
      pointsLoss: { type: Number, default: 0 },
      qualifyCount: { type: Number, default: 4 },
      impactPlayerAllowed: { type: Boolean, default: true },
    },
    startDate: Date,
    endDate: Date,
    venue: String,
    status: {
      type: String,
      enum: ["DRAFT", "UPCOMING", "LIVE", "COMPLETED"],
      default: "DRAFT",
    },
  },
  { timestamps: true }
);

TournamentSchema.index({ slug: 1 });
TournamentSchema.index({ status: 1, startDate: 1 });

export default mongoose.models.Tournament ||
  mongoose.model("Tournament", TournamentSchema);
