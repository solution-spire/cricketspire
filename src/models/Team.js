import mongoose from "mongoose";

const SquadMemberSchema = new mongoose.Schema(
  {
    player: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PlayerProfile",
      required: true,
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    jerseyNumber: Number,
    isCaptain: { type: Boolean, default: false },
    isViceCaptain: { type: Boolean, default: false },
    isImpactPlayer: { type: Boolean, default: false },
    isBench: { type: Boolean, default: false },
  },
  { _id: false }
);

const TeamSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    shortName: { type: String, maxlength: 4 },
    logo: { type: String, default: "" },
    club: { type: mongoose.Schema.Types.ObjectId, ref: "Club", index: true },
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tournament",
      index: true,
    },
    captain: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    viceCaptain: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    squad: [SquadMemberSchema],
    stats: {
      played: { type: Number, default: 0 },
      won: { type: Number, default: 0 },
      lost: { type: Number, default: 0 },
      tied: { type: Number, default: 0 },
      nrr: { type: Number, default: 0 },
    },
    matchHistory: [{ type: mongoose.Schema.Types.ObjectId, ref: "Match" }],
  },
  { timestamps: true }
);

TeamSchema.index({ tournament: 1, name: 1 });

export default mongoose.models.Team || mongoose.model("Team", TeamSchema);
