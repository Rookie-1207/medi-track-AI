const express = require("express");
const {
  deleteReport,
  getReport,
  getReports,
  getTrends,
  uploadReport,
} = require("../controllers/reportController");
const protect = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

router.use(protect);
router.post("/upload", upload.single("report"), uploadReport);
router.get("/", getReports);
router.get("/trends", getTrends);
router.get("/:id", getReport);
router.delete("/:id", deleteReport);

module.exports = router;

