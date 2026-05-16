import mongoose from "mongoose";
import { BALL_TYPES, WICKET_TYPES } from "@/config/constants";

export const BallEventSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    inningsIndex: { type: Number, required: true, default: 0 },
    over: { type: Number, required: true, min: 0 },
    ball: { type: Number, required: true, min: 0 },
    legalBall: { type: Boolean, default: true },
    type: {
      type: String,
      enum: Object.values(BALL_TYPES),
      required: true,
    },
    runs: { type: Number, default: 0 },
    batsmanId: String,
    nonStrikerId: String,
    bowlerId: String,
    wicketType: { type: String, enum: [...Object.values(WICKET_TYPES), null] },
    dismissedPlayerId: String,
    fielderId: String,
    isBoundary: { type: Boolean, default: false },
    isSix: { type: Boolean, default: false },
    extraRuns: { type: Number, default: 0 },
    penaltyRuns: { type: Number, default: 0 },
    notes: String,
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const BallEventLogSchema = new mongoose.Schema(
  {
    match: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Match",
      required: true,
      index: true,
    },
    events: [BallEventSchema],
    version: { type: Number, default: 1 },
  },
  { timestamps: true }
);

BallEventLogSchema.index({ match: 1 }, { unique: true });

export default mongoose.models.BallEventLog ||
  mongoose.model("BallEventLog", BallEventLogSchema);

export { BallEventSchema };
