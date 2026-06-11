const Report = require("../models/Report");
const asyncHandler = require("../middleware/asyncHandler");
const { analyzeMedicalReport } = require("../services/geminiService");
const { extractTextFromPdf } = require("../services/pdfService");
const { buildTrends } = require("../services/trendService");

const parseReportDate = (value) => {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
};

const uploadReport = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "A PDF report is required" });
  }

  const rawText = await extractTextFromPdf(req.file.buffer);

  if (!rawText || rawText.length < 20) {
    return res.status(422).json({
      message:
        "Could not extract readable text from this PDF. Try a text-based report or a clearer scanned report.",
    });
  }

  const analysis = await analyzeMedicalReport(rawText);

  const report = await Report.create({
    userId: req.user._id,
    originalFileName: req.file.originalname,
    patientName: analysis.patientName,
    reportDate: parseReportDate(analysis.reportDate),
    rawText,
    extractedTests: analysis.tests,
    overallSummary: analysis.overallSummary,
    importantWarnings: analysis.importantWarnings,
    doctorRecommended: analysis.doctorRecommended,
  });

  res.status(201).json({ report });
});

const getReports = asyncHandler(async (req, res) => {
  const reports = await Report.find({ userId: req.user._id })
    .sort({ reportDate: -1, createdAt: -1 })
    .select("-rawText");

  res.json({ reports });
});

const getReport = asyncHandler(async (req, res) => {
  const report = await Report.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!report) {
    return res.status(404).json({ message: "Report not found" });
  }

  res.json({ report });
});

const deleteReport = asyncHandler(async (req, res) => {
  const report = await Report.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!report) {
    return res.status(404).json({ message: "Report not found" });
  }

  res.json({ message: "Report deleted" });
});

const getTrends = asyncHandler(async (req, res) => {
  const reports = await Report.find({ userId: req.user._id }).sort({
    reportDate: 1,
    createdAt: 1,
  });

  res.json({ trends: buildTrends(reports) });
});

module.exports = { uploadReport, getReports, getReport, deleteReport, getTrends };

