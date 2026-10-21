const {
    generateInterviewQuestions,
    evaluateInterview
} = require("../services/aiService");

const db = require("../config/db");

const generateQuestion = async (req, res) => {

    console.log("AI Request Body:", req.body);

    const {
        role,
        interviewType,
        difficulty,
        questionCount
    } = req.body;

    console.log("role:", role);
    console.log("interviewType:", interviewType);
    console.log("difficulty:", difficulty);
    console.log("questionCount:", questionCount);

    if (
        !role ||
        !interviewType ||
        !difficulty ||
        questionCount == null
    ) {
        console.log("VALIDATION FAILED");

        return res.status(400).json({
            message: "All interview details are required"
        });
    }

    console.log("VALIDATION PASSED");

    try {

        const questions = await generateInterviewQuestions(
            role,
            interviewType,
            difficulty,
            questionCount
        );

        console.log("AI QUESTIONS GENERATED");

        res.status(200).json({
            message: "Questions generated successfully",
            questions
        });

    } catch (error) {

        console.log("AI Controller Error:");
        console.log(error.message);

        res.status(500).json({
            message: "Failed to generate questions"
        });
    }
};

const evaluateAnswers = async (req, res) => {
    const {
        role,
        interviewType,
        difficulty,
        questions,
        answers
    } = req.body;

    // 1. Validate required information
    if (
        typeof role !== "string" ||
        !role.trim() ||
        typeof interviewType !== "string" ||
        !interviewType.trim() ||
        typeof difficulty !== "string" ||
        !difficulty.trim()
    ) {
        return res.status(400).json({
            message: "Role, interview type and difficulty are required."
        });
    }

    // 2. Validate question and answer arrays
    if (
        !Array.isArray(questions) ||
        !Array.isArray(answers) ||
        questions.length === 0
    ) {
        return res.status(400).json({
            message: "Valid questions and answers are required."
        });
    }

    if (questions.length !== answers.length) {
        return res.status(400).json({
            message: "The number of questions and answers must match."
        });
    }

    // 3. Prevent empty or invalid entries
    if (
        questions.some(
            (question) =>
                typeof question !== "string" || !question.trim()
        ) ||
        answers.some(
            (answer) =>
                typeof answer !== "string" || !answer.trim()
        )
    ) {
        return res.status(400).json({
            message: "Every question and answer must contain text."
        });
    }

    try {
        // 4. Evaluate answers using Groq AI
        const result = await evaluateInterview(
            role.trim(),
            interviewType.trim(),
            difficulty.trim(),
            questions,
            answers
        );

        // 5. Verify the AI response before saving
        if (
            !result ||
            !Number.isFinite(Number(result.totalScore)) ||
            Number(result.totalScore) < 0 ||
            Number(result.totalScore) > 100 ||
            typeof result.overallFeedback !== "string" ||
            !Array.isArray(result.strengths) ||
            !Array.isArray(result.improvements) ||
            !Array.isArray(result.evaluations) ||
            result.evaluations.length !== questions.length
        ) {
            console.error("Invalid AI evaluation response.");

            return res.status(502).json({
                message: "The AI returned an invalid evaluation. Please try again."
            });
        }

        console.log("AI Evaluation Generated");

        // 6. Prepare the MySQL insert
        const sql = `
            INSERT INTO interviews
            (
                user_id,
                role,
                interview_type,
                difficulty,
                question_count,
                total_score,
                overall_feedback,
                strengths,
                improvements,
                questions,
                answers,
                evaluations
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [
            req.user.id,
            role.trim(),
            interviewType.trim(),
            difficulty.trim(),
            questions.length,
            Number(result.totalScore),
            result.overallFeedback,
            JSON.stringify(result.strengths),
            JSON.stringify(result.improvements),
            JSON.stringify(questions),
            JSON.stringify(answers),
            JSON.stringify(result.evaluations)
        ];

        // 7. Save the evaluated result
        db.query(sql, values, (dbError, dbResult) => {
            if (dbError) {
                console.error("Database Insert Error:", dbError);

                return res.status(500).json({
                    message: "AI evaluation completed, but saving the result failed. Please try again."
                });
            }

            console.log(
                "Interview result saved in MySQL. ID:",
                dbResult.insertId
            );

            // Send success only after saving succeeds
            return res.status(200).json({
                message: "Interview evaluated and saved successfully",
                interviewId: dbResult.insertId,
                result
            });
        });

    } catch (error) {
        console.error("AI Evaluation Error:", error.message);

        // Handle AI rate limits
        const providerStatus = Number(
            error.status || error.statusCode
        );

        if (providerStatus === 429) {
            return res.status(429).json({
                message: "The AI service is busy. Please try again later."
            });
        }

        // Handle provider outages
        if (providerStatus === 503 || providerStatus >= 500) {
            return res.status(503).json({
                message: "The AI service is temporarily unavailable. Please try again later."
            });
        }

        // Avoid exposing API keys or internal error details
        return res.status(500).json({
            message: "Failed to evaluate your answers. Please try again."
        });
    }
};

module.exports = {
    generateQuestion,
    evaluateAnswers
};