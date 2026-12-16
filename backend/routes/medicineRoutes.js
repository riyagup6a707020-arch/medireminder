

const express = require("express");
const router = express.Router();

// Authentication middleware
const protect = require("../middleware/authMiddleware");

// Medicine controller
const {
    addMedicine,
    getMedicines,
    updateMedicine,
    deleteMedicine
} = require("../controllers/medicineController");


// All medicine routes are protected
router.use(protect);

// Add medicine
router.post("/", addMedicine);

// Get all medicines
router.get("/", getMedicines);

// Update medicine
router.put("/:id", updateMedicine);

// Delete medicine
router.delete("/:id", deleteMedicine);

module.exports = router;
