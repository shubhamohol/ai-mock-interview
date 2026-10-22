
require("dotenv").config();

const express = require("express");
const cors = require("cors");

require("./config/db");

const authRoutes = require("./routes/authRoutes");
const interviewRoutes = require("./routes/interviewRoutes");
const aiRoutes = require("./routes/aiRoutes");

const app = express();

// Use the frontend origins configured in .env.
// During local development, allow the Vite frontend by default.

const allowedOrigins = (
    process.env.FRONTEND_URL
        ? `${process.env.FRONTEND_URL},http://localhost:5173`
        : "http://localhost:5173"
)
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);


// Allow requests only from configured frontend origins.
// Requests without an Origin header, such as Thunder Client,
// are also allowed.
app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            return callback(new Error("Origin not allowed by CORS"));
        }
    })
);

app.use(express.json());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/interviews", interviewRoutes);
app.use("/api/ai", aiRoutes);

// Backend health check
app.get("/", (req, res) => {
    res.status(200).send("AI Mock Interview Backend Running");
});

// Use the hosting provider's port when deployed.
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});