import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { ROLES } from "@/config/roles";

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },

    phone: { type: String, trim: true },

    avatar: { type: String, default: "" },

    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.USER,
      index: true,
    },

    playerProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PlayerProfile",
    },

    clubs: [{ type: mongoose.Schema.Types.ObjectId, ref: "Club" }],

    isActive: { type: Boolean, default: true },

    lastLoginAt: Date,
  },
  { timestamps: true }
);

UserSchema.index({ role: 1, createdAt: -1 });

UserSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 12);
});

UserSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.models.User ||
  mongoose.model("User", UserSchema);