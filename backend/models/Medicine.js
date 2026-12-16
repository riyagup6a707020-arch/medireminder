
const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        dosage: {
            type: String,
            required: true
        },

        frequency: {
            type: String,
            required: true
        },

        startDate: {
            type: Date,
            required: true
        },

        endDate: {
            type: Date,
            required: true
        },

        reminderTimes: {
            type: [String],
            required: true
        },

        instructions: {
            type: String,
            default: ""
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

const Medicine = mongoose.model("Medicine", medicineSchema);

module.exports = Medicine;
