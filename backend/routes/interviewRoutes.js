const express = require("express");
const router = express.Router();

const {
    createInterview,
    getDashboardStats,
    getInterviewHistory,
    getInterviewById,
    deleteInterview
} = require("../controllers/interviewController");

const authMiddleware = require("../middleware/authMiddleware");

// Create interview
router.post(
    "/",
    authMiddleware,
    createInterview
);

// Dashboard statistics
router.get(
    "/dashboard",
    authMiddleware,
    getDashboardStats
);

// Interview history
router.get(
    "/history",
    authMiddleware,
    getInterviewHistory
);

// Delete an interview
router.delete(
    "/:id",
    authMiddleware,
    deleteInterview
);

// Get one interview's details
router.get(
    "/:id",
    authMiddleware,
    getInterviewById
);

module.exports = router;