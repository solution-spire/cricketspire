import mongoose from "mongoose";

const MemberSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    role: {
      type: String,
      enum: ["MEMBER", "CAPTAIN", "ADMIN"],
      default: "MEMBER",
    },
    joinedAt: { type: Date, default: Date.now },
    weeklyCheckIns: [{ weekStart: Date, checkedInAt: Date }],
    internalRating: { type: Number, default: 50 },
  },
  { _id: false }
);

const ClubSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, default: "" },
    logo: { type: String, default: "" },
    city: { type: String, default: "" },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    members: [MemberSchema],
    captains: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    teams: [{ type: mongoose.Schema.Types.ObjectId, ref: "Team" }],
    rankings: [
      {
        player: { type: mongoose.Schema.Types.ObjectId, ref: "PlayerProfile" },
        points: { type: Number, default: 0 },
        rank: Number,
      },
    ],
    settings: {
      autoShuffleEnabled: { type: Boolean, default: true },
      maxSquadSize: { type: Number, default: 15 },
      weeklyCheckInDay: { type: Number, default: 0 },
    },
    isPublic: { type: Boolean, default: true },
  },
  { timestamps: true }
);

ClubSchema.index({ slug: 1 });
ClubSchema.index({ "members.user": 1 });
ClubSchema.index({ createdAt: -1 });

export default mongoose.models.Club || mongoose.model("Club", ClubSchema);
