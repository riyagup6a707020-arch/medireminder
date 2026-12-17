
require("dotenv").config();
const cors = require("cors");
const express = require("express");

const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const medicineRoutes = require("./routes/medicineRoutes");
const doseRoutes = require("./routes/doseRoutes");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(cors({
    origin: [
        "http://127.0.0.1:3000",
        "http://localhost:3000",
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// IMPORTANT: JSON parser must come before routes
app.use(express.json());

// API rate limiting
app.use("/api", rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false
}));

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/doses", doseRoutes);

// Medicine routes
app.use("/api/medicines", medicineRoutes);

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "MediReminder API is running"
    });
});

// Start server after database connection
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();



