const mongoose = require("mongoose");

const testSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    value: { type: Number, required: true },
    unit: { type: String, default: "" },
    normalRange: { type: String, default: "" },
    status: {
      type: String,
      enum: ["normal", "low", "high"],
      default: "normal",
    },
    simpleExplanation: { type: String, default: "" },
    possibleReason: { type: String, default: "" },
    suggestion: { type: String, default: "" },
  },
  { _id: false }
);

const reportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    originalFileName: { type: String, required: true },
    patientName: { type: String, default: "" },
    reportDate: { type: Date },
    rawText: { type: String, required: true },
    extractedTests: [testSchema],
    overallSummary: { type: String, default: "" },
    importantWarnings: [{ type: String }],
    doctorRecommended: { type: Boolean, default: false },
  },
  { timestamps: true }
);

reportSchema.index({ userId: 1, reportDate: -1, createdAt: -1 });

module.exports = mongoose.model("Report", reportSchema);

