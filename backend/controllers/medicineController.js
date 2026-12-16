
const Medicine = require("../models/Medicine");

// ADD MEDICINE
const addMedicine = async (req, res) => {
    try {
        const {
            name,
            dosage,
            frequency,
            startDate,
            endDate,
            reminderTimes,
            instructions
        } = req.body;

        if (
            !name || !dosage || !frequency ||
            !startDate || !endDate ||
            !Array.isArray(reminderTimes) ||
            reminderTimes.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        const medicine = await Medicine.create({
            user: req.user._id,
            name,
            dosage,
            frequency,
            startDate,
            endDate,
            reminderTimes,
            instructions
        });

        res.status(201).json({
            success: true,
            message: "Medicine added successfully",
            medicine
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET ALL MEDICINES
const getMedicines = async (req, res) => {
    try {
        const medicines = await Medicine.find({
            user: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            medicines
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// UPDATE MEDICINE
const updateMedicine = async (req, res) => {
    try {
        const medicine = await Medicine.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!medicine) {
            return res.status(404).json({
                success: false,
                message: "Medicine not found"
            });
        }

        const allowedFields = [
            "name",
            "dosage",
            "frequency",
            "startDate",
            "endDate",
            "reminderTimes",
            "instructions",
            "isActive"
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                medicine[field] = req.body[field];
            }
        });

        await medicine.save();

        res.status(200).json({
            success: true,
            message: "Medicine updated successfully",
            medicine
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// DELETE MEDICINE
const deleteMedicine = async (req, res) => {
    try {
        const medicine = await Medicine.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!medicine) {
            return res.status(404).json({
                success: false,
                message: "Medicine not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Medicine deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    addMedicine,
    getMedicines,
    updateMedicine,
    deleteMedicine
};
