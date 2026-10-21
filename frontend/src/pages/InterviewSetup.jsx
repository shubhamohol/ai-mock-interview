import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function InterviewSetup() {

    const navigate = useNavigate();

    const [role, setRole] = useState("");
    const [interviewType, setInterviewType] = useState("");
    const [difficulty, setDifficulty] = useState("");
    const [questionCount, setQuestionCount] = useState(5);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const handleStartInterview = async (e) => {
    e.preventDefault();

    // Clear any previous error
    setErrorMessage("");

    // Validate the selected options
    if (
        !role ||
        !interviewType ||
        !difficulty ||
        !Number.isInteger(Number(questionCount)) ||
        Number(questionCount) < 1
    ) {
        setErrorMessage(
            "Please select all interview options correctly."
        );
        return;
    }

    // Check login token
    const token = localStorage.getItem("token");

    if (!token) {
        navigate("/login");
        return;
    }

    try {
        setLoading(true);

        // Request AI-generated questions
        const response = await axios.post(
            "http://https://ai-mock-interview-backend-b7eb.onrender.com/api/ai/generate-question",
            {
                role,
                interviewType,
                difficulty,
                questionCount: Number(questionCount)
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        // Validate the backend response
        const questionsText = response.data?.questions;

        if (
            typeof questionsText !== "string" ||
            !questionsText.trim()
        ) {
            setErrorMessage(
                "No questions were generated. Please try again."
            );
            return;
        }

        // Convert numbered text into an array of questions
        const questions = questionsText
            .split(/\n(?=\s*\d+[.)]\s*)/)
            .map((question) => question.trim())
            .filter((question) => question.length > 0);

        if (questions.length === 0) {
            setErrorMessage(
                "Could not process the generated questions. Please try again."
            );
            return;
        }

        console.log("Questions Array:", questions);

        // Navigate to the interview page
        navigate("/interview", {
            state: {
                questions,
                role,
                interviewType,
                difficulty,
                questionCount: Number(questionCount)
            }
        });

    } catch (error) {
        console.error("Interview Setup Error:", error);

        // Invalid or expired JWT
        if (error.response?.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/login");
            return;
        }

        // AI provider rate limit
        if (error.response?.status === 429) {
            setErrorMessage(
                "The AI service is temporarily rate-limited. Please try again later."
            );
        } else if (error.response) {
            // Backend returned an error
            setErrorMessage(
                error.response.data?.message ||
                "Failed to generate interview questions."
            );
        } else {
            // Backend unavailable or network connection failed
            setErrorMessage(
                "Cannot connect to the server. Please check that the backend is running."
            );
        }

    } finally {
        setLoading(false);
    }
};


    return (
        <div className="min-h-screen bg-slate-950 text-white px-6 py-10">

            <div className="max-w-3xl mx-auto">

                {/* Header */}
                <div className="text-center mb-10">

                    <p className="text-blue-400 font-medium mb-2">
                        AI MOCK INTERVIEW
                    </p>

                    <h1 className="text-4xl font-bold mb-3">
                        Setup Your Interview
                    </h1>

                    <p className="text-slate-400">
                        Choose your preferences before starting your interview.
                    </p>

                </div>


                {/* Setup Card */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">

                    <form onSubmit={handleStartInterview}>

                        {/* Job Role */}
                        <div className="mb-6">

                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Job Role
                            </label>

                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 text-white p-3.5 rounded-xl outline-none focus:border-blue-500"
                            >

                                <option value="">
                                    Select Job Role
                                </option>

                                <option value="Software Developer">
                                    Software Developer
                                </option>

                                <option value="Frontend Developer">
                                    Frontend Developer
                                </option>

                                <option value="Backend Developer">
                                    Backend Developer
                                </option>

                                <option value="Full Stack Developer">
                                    Full Stack Developer
                                </option>

                                <option value="Java Developer">
                                    Java Developer
                                </option>

                            </select>

                        </div>


                        {/* Interview Type */}
                        <div className="mb-6">

                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Interview Type
                            </label>

                            <select
                                value={interviewType}
                                onChange={(e) => setInterviewType(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 text-white p-3.5 rounded-xl outline-none focus:border-blue-500"
                            >

                                <option value="">
                                    Select Interview Type
                                </option>

                                <option value="Technical">
                                    Technical
                                </option>

                                <option value="HR">
                                    HR
                                </option>

                                <option value="Mixed">
                                    Mixed
                                </option>

                            </select>

                        </div>


                        {/* Difficulty */}
                        <div className="mb-6">

                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Difficulty
                            </label>

                            <select
                                value={difficulty}
                                onChange={(e) => setDifficulty(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 text-white p-3.5 rounded-xl outline-none focus:border-blue-500"
                            >

                                <option value="">
                                    Select Difficulty
                                </option>

                                <option value="Easy">
                                    Easy
                                </option>

                                <option value="Medium">
                                    Medium
                                </option>

                                <option value="Hard">
                                    Hard
                                </option>

                            </select>

                        </div>


                        {/* Number of Questions */}
                        <div className="mb-8">

                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Number of Questions
                            </label>

                            <select
                                value={questionCount}
                                onChange={(e) =>
                                    setQuestionCount(Number(e.target.value))
                                }
                                className="w-full bg-slate-800 border border-slate-700 text-white p-3.5 rounded-xl outline-none focus:border-blue-500"
                            >

                                <option value={5}>
                                    5 Questions
                                </option>

                                <option value={10}>
                                    10 Questions
                                </option>

                                <option value={15}>
                                    15 Questions
                                </option>

                            </select>

                        </div>


                        {errorMessage && (
    <div
        role="alert"
        className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
    >
        {errorMessage}
    </div>
)}

                        {/* Start Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition duration-300 shadow-lg shadow-blue-500/20 cursor-pointer"
                        >
                            {loading
                                ? "Generating Questions..."
                                : "Start AI Interview →"}
                        </button>

                    </form>

                </div>

            </div>

        </div>
    );
}

export default InterviewSetup;