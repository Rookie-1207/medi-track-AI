const { GoogleGenerativeAI } = require("@google/generative-ai");

const REQUIRED_TEST_KEYS = [
  "name",
  "value",
  "unit",
  "normalRange",
  "status",
  "simpleExplanation",
  "possibleReason",
  "suggestion",
];

const commonPatterns = [
  { name: "Hemoglobin", unit: "g/dL", normalRange: "13.0-17.0", low: 13, high: 17, regex: /(?:hemoglobin|hb)\s*[:\-]?\s*(\d+(?:\.\d+)?)/i },
  { name: "WBC", unit: "10^3/uL", normalRange: "4.0-11.0", low: 4, high: 11, regex: /(?:wbc|white blood cells?)\s*[:\-]?\s*(\d+(?:\.\d+)?)/i },
  { name: "Platelets", unit: "10^3/uL", normalRange: "150-450", low: 150, high: 450, regex: /(?:platelets?)\s*[:\-]?\s*(\d+(?:\.\d+)?)/i },
  { name: "Glucose", unit: "mg/dL", normalRange: "70-99", low: 70, high: 99, regex: /(?:glucose|fasting blood sugar|fbs)\s*[:\-]?\s*(\d+(?:\.\d+)?)/i },
  { name: "Cholesterol", unit: "mg/dL", normalRange: "<200", low: 0, high: 200, regex: /(?:total cholesterol|cholesterol)\s*[:\-]?\s*(\d+(?:\.\d+)?)/i },
  { name: "Vitamin D", unit: "ng/mL", normalRange: "30-100", low: 30, high: 100, regex: /(?:vitamin d|25-oh vitamin d)\s*[:\-]?\s*(\d+(?:\.\d+)?)/i },
  { name: "TSH", unit: "mIU/L", normalRange: "0.4-4.0", low: 0.4, high: 4, regex: /(?:tsh)\s*[:\-]?\s*(\d+(?:\.\d+)?)/i },
];

const getStatus = (value, low, high) => {
  if (value < low) return "low";
  if (value > high) return "high";
  return "normal";
};

const fallbackAnalysis = (rawText) => {
  const tests = commonPatterns
    .map((marker) => {
      const match = rawText.match(marker.regex);
      if (!match) return null;

      const value = Number(match[1]);
      const status = getStatus(value, marker.low, marker.high);

      return {
        name: marker.name,
        value,
        unit: marker.unit,
        normalRange: marker.normalRange,
        status,
        simpleExplanation:
          status === "normal"
            ? `${marker.name} appears within the common reference range.`
            : `${marker.name} appears ${status} compared with the common reference range.`,
        possibleReason:
          status === "normal"
            ? "No obvious concern from this marker alone."
            : "Many factors can influence this marker, including hydration, nutrition, medicines, recent illness, or lab-specific ranges.",
        suggestion:
          status === "normal"
            ? "Keep monitoring this value with future reports."
            : "Review this result with a qualified clinician, especially if symptoms are present.",
      };
    })
    .filter(Boolean);

  const abnormalCount = tests.filter((test) => test.status !== "normal").length;

  return {
    patientName: "",
    reportDate: "",
    tests,
    overallSummary:
      tests.length === 0
        ? "The report text was extracted, but no common biomarkers were confidently detected by the fallback parser."
        : `Found ${tests.length} common biomarker${tests.length === 1 ? "" : "s"} with ${abnormalCount} outside common reference ranges.`,
    importantWarnings:
      abnormalCount > 0
        ? ["Some values appear outside common reference ranges. Please discuss them with a doctor."]
        : [],
    doctorRecommended: abnormalCount > 0,
  };
};

const extractJson = (text) => {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");

  if (start === -1 || end === -1) {
    throw new Error("Gemini did not return JSON");
  }

  return JSON.parse(candidate.slice(start, end + 1));
};

const normalizeAnalysis = (analysis) => {
  const tests = Array.isArray(analysis.tests) ? analysis.tests : [];

  return {
    patientName: String(analysis.patientName || ""),
    reportDate: analysis.reportDate || "",
    tests: tests
      .map((test) => {
        const normalized = {};
        REQUIRED_TEST_KEYS.forEach((key) => {
          normalized[key] = test?.[key] ?? "";
        });
        normalized.name = String(normalized.name || "").trim();
        normalized.value = Number(normalized.value);
        normalized.status = ["normal", "low", "high"].includes(normalized.status)
          ? normalized.status
          : "normal";
        return normalized;
      })
      .filter((test) => test.name && Number.isFinite(test.value)),
    overallSummary: String(analysis.overallSummary || ""),
    importantWarnings: Array.isArray(analysis.importantWarnings)
      ? analysis.importantWarnings.map(String).filter(Boolean)
      : [],
    doctorRecommended: Boolean(analysis.doctorRecommended),
  };
};

const analyzeMedicalReport = async (rawText) => {
  if (!process.env.GEMINI_API_KEY) {
    return fallbackAnalysis(rawText);
  }

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    generationConfig: {
      temperature: 0.2,
      responseMimeType: "application/json",
    },
  });

  const prompt = `
You are helping users understand medical report values for education only.
Do not diagnose. Extract only values present in the report text.
Return strict JSON with this shape:
{
  "patientName": "",
  "reportDate": "",
  "tests": [
    {
      "name": "Hemoglobin",
      "value": 13.5,
      "unit": "g/dL",
      "normalRange": "13.0-17.0",
      "status": "normal | low | high",
      "simpleExplanation": "",
      "possibleReason": "",
      "suggestion": ""
    }
  ],
  "overallSummary": "",
  "importantWarnings": [],
  "doctorRecommended": true
}

Report text:
${rawText.slice(0, 22000)}
`;

  try {
    const response = await model.generateContent(prompt);
    const text = response.response.text();
    return normalizeAnalysis(extractJson(text));
  } catch (error) {
    console.warn("Gemini analysis failed, using fallback:", error.message);
    return fallbackAnalysis(rawText);
  }
};

module.exports = { analyzeMedicalReport, fallbackAnalysis };

