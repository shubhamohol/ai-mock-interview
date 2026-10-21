const express = require("express");

const router = express.Router();

const {
    generateQuestion,
    evaluateAnswers
} = require("../controllers/aiController");

const authMiddleware = require("../middleware/authMiddleware");

router.post(
    "/generate-question",
    authMiddleware,
    generateQuestion
);

router.post(
    "/evaluate",
    authMiddleware,
    evaluateAnswers
);

module.exports = router;