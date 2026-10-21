const {
    generateInterviewQuestions
} = require("../services/aiService");

const createInterview = async (req, res) => {

    const {
        role,
        interviewType,
        difficulty,
        questionCount
    } = req.body;

    if (!role || !interviewType || !difficulty || !questionCount) {
        return res.status(400).json({
            message: "All interview details are required"
        });
    }

    try {

        const questions = await generateInterviewQuestions(
            role,
            interviewType,
            difficulty,
            questionCount
        );

        res.status(201).json({
            message: "Interview questions generated successfully",
            interview: {
                role,
                interviewType,
                difficulty,
                questionCount
            },
            questions
        });

    } catch (error) {

        console.log("AI Error:", error);

        res.status(500).json({
            message: "Failed to generate interview questions"
        });
    }
};

const db = require("../config/db");

const getDashboardStats = (req, res) => {
    const userId = req.user.id;

    const statsQuery = `
        SELECT
            COUNT(*) AS totalInterviews,
            COALESCE(ROUND(AVG(total_score), 2), 0) AS averageScore,
            COALESCE(SUM(question_count), 0) AS questionsAnswered,
            COALESCE(MAX(total_score), 0) AS bestScore
        FROM interviews
        WHERE user_id = ?
    `;

    const recentQuery = `
        SELECT
            id,
            role,
            interview_type,
            difficulty,
            question_count,
            total_score,
            created_at
        FROM interviews
        WHERE user_id = ?
        ORDER BY created_at DESC
        LIMIT 5
    `;

    db.query(statsQuery, [userId], (statsError, statsResult) => {
        if (statsError) {
            console.log("Stats Error:");
            console.log(statsError);

            return res.status(500).json({
                message: "Failed to fetch dashboard stats"
            });
        }

        db.query(recentQuery, [userId], (recentError, recentResult) => {
            if (recentError) {
                console.log("Recent Interviews Error:");
                console.log(recentError);

                return res.status(500).json({
                    message: "Failed to fetch recent interviews"
                });
            }

            res.status(200).json({
                stats: statsResult[0],
                recentInterviews: recentResult
            });
        });
    });
};

const getInterviewHistory = (req, res) => {
    const userId = req.user.id;

    const sql = `
        SELECT
            id,
            role,
            interview_type,
            difficulty,
            question_count,
            total_score,
            overall_feedback,
            created_at
        FROM interviews
        WHERE user_id = ?
        ORDER BY created_at DESC
    `;

    db.query(sql, [userId], (error, results) => {
        if (error) {
            console.log("Interview History Error:");
            console.log(error);

            return res.status(500).json({
                message: "Failed to fetch interview history"
            });
        }

        res.status(200).json({
            interviews: results
        });
    });
};

const getInterviewById = (req, res) => {
    const interviewId = req.params.id;
    const userId = req.user.id;

    const sql = `
        SELECT
            id,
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
            evaluations,
            created_at
        FROM interviews
        WHERE id = ? AND user_id = ?
    `;

    db.query(
        sql,
        [interviewId, userId],
        (error, results) => {

            if (error) {
                console.log("Interview Details Error:");
                console.log(error);

                return res.status(500).json({
                    message: "Failed to fetch interview details"
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    message: "Interview not found"
                });
            }

            const interview = results[0];

            // -----------------------------------------
            // Convert JSON fields safely
            // -----------------------------------------
            const parseJsonField = (value, fallback) => {

                // No value
                if (value === null || value === undefined) {
                    return fallback;
                }

                // Already an array/object
                if (typeof value !== "string") {
                    return value;
                }

                // String → convert to JSON
                try {
                    return JSON.parse(value);
                } catch (parseError) {
                    console.log("JSON Parse Error:");
                    console.log(parseError);

                    return fallback;
                }
            };

            interview.strengths = parseJsonField(
                interview.strengths,
                []
            );

            interview.improvements = parseJsonField(
                interview.improvements,
                []
            );

            interview.questions = parseJsonField(
                interview.questions,
                []
            );

            interview.answers = parseJsonField(
                interview.answers,
                []
            );

            interview.evaluations = parseJsonField(
                interview.evaluations,
                []
            );

            console.log("Interview Details Fetched:");
            console.log(interview);

            res.status(200).json({
                interview
            });
        }
    );
};

// Delete an interview belonging to the logged-in user
const deleteInterview = (req, res) => {
    const interviewId = Number(req.params.id);
    const userId = req.user.id;

    // Validate interview ID
    if (!Number.isInteger(interviewId) || interviewId <= 0) {
        return res.status(400).json({
            message: "Invalid interview ID"
        });
    }

    const sql = `
        DELETE FROM interviews
        WHERE id = ? AND user_id = ?
    `;

    db.query(sql, [interviewId, userId], (error, result) => {
        if (error) {
            console.log("Delete Interview Error:");
            console.log(error);

            return res.status(500).json({
                message: "Failed to delete interview"
            });
        }

        // No matching interview for this user
        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Interview not found"
            });
        }

        return res.status(200).json({
            message: "Interview deleted successfully"
        });
    });
};

module.exports = {
    createInterview,
    getDashboardStats,
    getInterviewHistory,
    getInterviewById,
    deleteInterview
};