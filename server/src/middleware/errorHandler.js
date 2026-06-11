const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err.name === "ValidationError") {
    const message = Object.values(err.errors)
      .map((item) => item.message)
      .join(", ");
    return res.status(400).json({ message });
  }

  if (err.name === "ZodError") {
    const message = err.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join(", ");
    return res.status(400).json({ message });
  }

  if (err.name === "MulterError") {
    const message =
      err.code === "LIMIT_FILE_SIZE" ? "PDF must be 8MB or smaller" : err.message;
    return res.status(400).json({ message });
  }

  if (err.message === "Only PDF reports are allowed") {
    return res.status(400).json({ message: err.message });
  }

  if (err.code === 11000) {
    return res.status(409).json({ message: "Email is already registered" });
  }

  if (err.name === "CastError") {
    return res.status(404).json({ message: "Resource not found" });
  }

  return res.status(err.statusCode || 500).json({
    message: err.message || "Something went wrong",
  });
};

module.exports = errorHandler;
