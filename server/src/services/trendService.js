const trackedBiomarkers = [
  { label: "Hemoglobin", aliases: ["hemoglobin", "hb"] },
  { label: "WBC", aliases: ["wbc", "white blood cell", "white blood cells"] },
  { label: "Platelets", aliases: ["platelet", "platelets"] },
  { label: "Cholesterol", aliases: ["cholesterol", "total cholesterol"] },
  { label: "Glucose", aliases: ["glucose", "fasting blood sugar", "fbs"] },
  { label: "Vitamin D", aliases: ["vitamin d", "25-oh vitamin d"] },
  { label: "TSH", aliases: ["tsh"] },
];

const normalize = (value = "") => value.toLowerCase().replace(/[^a-z0-9]/g, "");

const matchesMarker = (testName, marker) => {
  const normalizedName = normalize(testName);
  return marker.aliases.some((alias) => normalizedName.includes(normalize(alias)));
};

const buildTrends = (reports) =>
  trackedBiomarkers.map((marker) => {
    const points = reports
      .map((report) => {
        const test = report.extractedTests.find((item) => matchesMarker(item.name, marker));
        if (!test) return null;

        return {
          reportId: report._id,
          date: (report.reportDate || report.createdAt).toISOString().slice(0, 10),
          value: test.value,
          unit: test.unit,
          status: test.status,
        };
      })
      .filter(Boolean);

    return {
      name: marker.label,
      points,
    };
  });

module.exports = { buildTrends, trackedBiomarkers };

