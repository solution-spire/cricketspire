import mongoose from "mongoose";

const SlotSchema = new mongoose.Schema(
  {
    dayOfWeek: { type: Number, min: 0, max: 6 },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    pricePerHour: { type: Number, default: 0 },
    isRecurring: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

const TurfSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    description: { type: String, default: "" },
    address: { type: String, default: "" },
    city: { type: String, default: "", index: true },
    images: [String],
    amenities: [String],
    pitchType: {
      type: String,
      enum: ["TURF", "MATTING", "CEMENT", "GRASS"],
      default: "TURF",
    },
    slots: [SlotSchema],
    pricePerHour: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

TurfSchema.index({ city: 1, isActive: 1 });
TurfSchema.index({ slug: 1 });

export default mongoose.models.Turf || mongoose.model("Turf", TurfSchema);
