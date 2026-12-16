
const mongoose = require("mongoose");

const doseSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        medicine: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Medicine",
            required: true
        },

        scheduledDate: {
            type: String,
            required: true
        },

        scheduledTime: {
            type: String,
            required: true
        },

        status: {
            type: String,
            enum: ["Pending", "Taken", "Missed"],
            default: "Pending"
        },

        takenAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

doseSchema.index(
    {
        user: 1,
        medicine: 1,
        scheduledDate: 1,
        scheduledTime: 1
    },
    { unique: true }
);

const Dose = mongoose.model("Dose", doseSchema);

module.exports = Dose;
