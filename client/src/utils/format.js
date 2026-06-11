export const disclaimer =
  "This tool is for educational understanding only and does not replace a doctor.";

export const formatDate = (value) => {
  if (!value) return "Date not found";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
};

export const getErrorMessage = (error) =>
  error?.response?.data?.message || error?.message || "Something went wrong";

export const statusClass = (status) => {
  if (status === "low") return "status-low";
  if (status === "high") return "status-high";
  return "status-normal";
};

export const abnormalCount = (report) =>
  report?.extractedTests?.filter((test) => test.status !== "normal").length || 0;

