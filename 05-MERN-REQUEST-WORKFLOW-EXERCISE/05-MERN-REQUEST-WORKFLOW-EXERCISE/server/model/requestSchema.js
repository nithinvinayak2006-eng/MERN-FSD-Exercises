const mongoose = require("mongoose");

const LOAN_TYPES = ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"];
const STATUSES = ["DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED"];

const requestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    loanType: {
      type: String,
      required: [true, "loanType is required"],
      enum: {
        values: LOAN_TYPES,
        message: "loanType must be one of HOME, PERSONAL, EDUCATION, VEHICLE",
      },
    },
    amount: {
      type: Number,
      required: [true, "amount is required"],
      min: [10000, "amount must be at least 10,000"],
      max: [10000000, "amount must be at most 10,000,000"],
      cast: "amount must be a number",
    },
    tenureMonths: {
      type: Number,
      required: [true, "tenureMonths is required"],
      min: [6, "tenureMonths must be at least 6"],
      max: [360, "tenureMonths must be at most 360"],
      cast: "tenureMonths must be a number",
      validate: {
        validator: Number.isInteger,
        message: "tenureMonths must be a whole number",
      },
    },
    purpose: {
      type: String,
      required: [true, "purpose is required"],
      trim: true,
      minlength: [10, "purpose must be at least 10 characters"],
      maxlength: [200, "purpose must be at most 200 characters"],
    },
    status: { type: String, enum: STATUSES, default: "DRAFT" },
    submittedAt: { type: Date },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    remarks: {
      type: String,
      trim: true,
      maxlength: [300, "remarks must be at most 300 characters"],
    },
    reviewedAt: { type: Date },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  { timestamps: true }
);

requestSchema.index({ user: 1, isDeleted: 1 });
requestSchema.index({ status: 1, isDeleted: 1 });

module.exports = mongoose.model("Request", requestSchema);
