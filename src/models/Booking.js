import mongoose from "mongoose";

const BookingSchema = new mongoose.Schema(
  {
    turf: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Turf",
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    date: { type: Date, required: true, index: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    isRecurring: { type: Boolean, default: false },
    recurringRule: {
      frequency: { type: String, enum: ["WEEKLY", "MONTHLY"] },
      until: Date,
    },
    totalAmount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"],
      default: "PENDING",
      index: true,
    },
    notes: String,
    paymentRef: String,
  },
  { timestamps: true }
);

BookingSchema.index({ turf: 1, date: 1, startTime: 1 });
BookingSchema.index({ user: 1, status: 1 });

export default mongoose.models.Booking || mongoose.model("Booking", BookingSchema);
