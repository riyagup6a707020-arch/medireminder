
const Dose = require("../models/Dose");
const Medicine = require("../models/Medicine");

// Generate doses for a date range
const generateDoses = async (req, res) => {
    try {
        const today = new Date().toISOString().slice(0, 10);

        const fromDate = req.body.fromDate || today;
        const toDate = req.body.toDate || today;

        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(fromDate) ||
            !/^\d{4}-\d{2}-\d{2}$/.test(toDate) ||
            fromDate > toDate
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid date range (YYYY-MM-DD)."
            });
        }

        const from = new Date(`${fromDate}T00:00:00.000Z`);
        const to = new Date(`${toDate}T00:00:00.000Z`);

        const days = Math.floor((to - from) / 86400000) + 1;

        if (days > 30) {
            return res.status(400).json({
                success: false,
                message: "You can generate doses for maximum 30 days at a time."
            });
        }

        const medicines = await Medicine.find({
            user: req.user._id,
            isActive: true,
            startDate: { $lte: to },
            endDate: { $gte: from }
        });

        const dosesToCreate = [];


        for (const medicine of medicines) {
            const start = new Date(medicine.startDate).toISOString().slice(0, 10);
            const end = new Date(medicine.endDate).toISOString().slice(0, 10);

            for (let i = 0; i < days; i++) {
                const date = new Date(from);
                date.setUTCDate(date.getUTCDate() + i);

                const dateString = date.toISOString().slice(0, 10);

                if (dateString < start || dateString > end) {
                    continue;
                }

                for (const time of medicine.reminderTimes || []) {
                    dosesToCreate.push({
                        user: req.user._id,
                        medicine: medicine._id,
                        scheduledDate: dateString,
                        scheduledTime: time,
                        status: "Pending"
                    });
                }
            }
        }
        console.log("User ID:", req.user._id);
        console.log("Found Medicines:", medicines.length);
        console.log("Generated Doses:", dosesToCreate.length);

        if (dosesToCreate.length > 0) {
            try {
                await Dose.insertMany(dosesToCreate, { ordered: false });
            } catch (error) {
                // Ignore duplicate doses; the unique index prevents duplicates.
                if (error.code !== 11000 && !error.writeErrors) {
                    throw error;
                }
            }
        }

        const doses = await Dose.find({
            user: req.user._id,
            scheduledDate: { $gte: fromDate, $lte: toDate }
        }).populate("medicine", "name dosage");

        res.status(200).json({
            success: true,
            message: "Dose schedule generated successfully",
            count: doses.length,
            doses
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get dose history
const getDoses = async (req, res) => {
    try {
        const filter = {
            user: req.user._id
        };

        if (req.query.date) {
            filter.scheduledDate = req.query.date;
        }

        if (req.query.status) {
            filter.status = req.query.status;
        }

        const doses = await Dose.find(filter)
            .populate("medicine", "name dosage")
            .sort({ scheduledDate: -1, scheduledTime: 1 });

        res.status(200).json({
            success: true,
            count: doses.length,
            doses
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Update dose status
const updateDoseStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Pending", "Taken", "Missed"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Pending, Taken or Missed."
            });
        }

        const dose = await Dose.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!dose) {
            return res.status(404).json({
                success: false,
                message: "Dose not found."
            });
        }

        dose.status = status;
        dose.takenAt = status === "Taken" ? new Date() : null;

        await dose.save();

        res.status(200).json({
            success: true,
            message: "Dose status updated successfully",
            dose
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    generateDoses,
    getDoses,
    updateDoseStatus
};
