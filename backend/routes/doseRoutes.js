
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    generateDoses,
    getDoses,
    updateDoseStatus
} = require("../controllers/doseController");

router.use(protect);

router.post("/generate", generateDoses);
router.get("/", getDoses);
router.patch("/:id/status", updateDoseStatus);

module.exports = router;
