import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import MarkdownContent from "../components/MarkdownContent";

function InterviewDetails() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [interview, setInterview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        const fetchInterviewDetails = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    navigate("/login");
                    return;
                }

                const response = await axios.get(
                    `http://https://ai-mock-interview-backend-b7eb.onrender.com/api/interviews/${id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                console.log(
                    "Interview Details:",
                    response.data
                );

                setInterview(response.data.interview);

            } catch (error) {
    console.log("Interview Details Error:", error);

    if (error.response?.status === 401) {
        // Token is invalid or expired
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login");
        return;
    }

    if (error.response?.status === 404) {
        setErrorMessage(
            "This interview was not found or you do not have permission to view it."
        );
    } else if (error.response) {
        // Backend returned an error
        setErrorMessage(
            error.response.data?.message ||
            "Failed to load interview details."
        );
    } else {
        // Server is stopped or connection failed
        setErrorMessage(
            "Cannot connect to the server. Please check that the backend is running."
        );
    }
} finally {
                setLoading(false);
            }
        };

        fetchInterviewDetails();
    }, [id, navigate]);

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
                <div className="text-center">
                    <div className="text-4xl mb-4">
                        🤖
                    </div>

                    <h2 className="text-2xl font-bold">
                        Loading Interview Result...
                    </h2>

                    <p className="text-slate-400 mt-2">
                        Please wait
                    </p>
                </div>
            </div>
        );
    }

   if (!interview) {
    return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-6">
            <div className="text-center max-w-lg">

                <div className="text-5xl mb-5">
                    ⚠️
                </div>

                <h2 className="text-2xl font-bold mb-3">
                    Unable to Open Interview
                </h2>

                <p className="text-slate-400 mb-6">
                    {errorMessage ||
                        "The requested interview could not be found."}
                </p>

                <button
                    onClick={() =>
                        navigate("/interview-history")
                    }
                    className="bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-xl font-semibold transition"
                >
                    ← Back to History
                </button>

            </div>
        </div>
    );
}

    return (
        <div className="min-h-screen bg-slate-950 text-white">

            {/* Navbar */}
            <nav className="border-b border-slate-800 bg-slate-950/90 backdrop-blur">

                <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">

                    <h1 className="text-2xl font-bold">
                        <span className="text-blue-500">
                            AI
                        </span>{" "}
                        Mock Interview
                    </h1>

                    <button
                        onClick={() =>
                            navigate("/interview-history")
                        }
                        className="text-blue-400 hover:text-blue-300 transition cursor-pointer"
                    >
                        ← Interview History
                    </button>

                </div>

            </nav>


            {/* Main */}
            <main className="max-w-6xl mx-auto px-6 py-10">

                {/* Header */}
                <div className="mb-8">

                    <p className="text-blue-400 font-medium mb-2">
                        Interview Result
                    </p>

                    <h2 className="text-4xl font-bold">
                        {interview.role}
                    </h2>

                    <p className="text-slate-400 mt-2">
                        {interview.interview_type}
                        {" • "}
                        {interview.difficulty}
                        {" • "}
                        {interview.question_count}
                        {" questions"}
                    </p>

                </div>


                {/* Score Card */}
                <div className="bg-violet-700 from-blue-600 via-indigo-600 to-purple-600 rounded-3xl p-8 mb-8">

                    <p className="text-blue-100 text-sm">
                        FINAL SCORE
                    </p>

                    <h3 className="text-5xl font-bold mt-2">
                        {Number(
                            interview.total_score || 0
                        ).toFixed(0)}%
                    </h3>

                </div>


                {/* Overall Feedback */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">

                    <h3 className="text-xl font-bold mb-4">
                        Overall Feedback
                    </h3>

                    <p className="text-slate-300 leading-7">
                        {interview.overall_feedback}
                    </p>

                </div>


                {/* Strengths and Improvements */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">

                    {/* Strengths */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

                        <h3 className="text-xl font-bold mb-4 text-green-400">
                            Strengths
                        </h3>

                        <div className="space-y-3">

                            {interview.strengths?.map(
                                (strength, index) => (
                                    <div
                                        key={index}
                                        className="bg-slate-800 rounded-xl p-4"
                                    >
                                        {strength}
                                    </div>
                                )
                            )}

                        </div>

                    </div>


                    {/* Improvements */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

                        <h3 className="text-xl font-bold mb-4 text-orange-400">
                            Improvements
                        </h3>

                        <div className="space-y-3">

                            {interview.improvements?.map(
                                (improvement, index) => (
                                    <div
                                        key={index}
                                        className="bg-slate-800 rounded-xl p-4"
                                    >
                                        {improvement}
                                    </div>
                                )
                            )}

                        </div>

                    </div>

                </div>


                {/* Questions and Answers */}
                <div className="space-y-6">

                    <h3 className="text-2xl font-bold">
                        Questions & Answers
                    </h3>

                    {interview.questions?.map(
                        (question, index) => {

                            const evaluation =
                                interview.evaluations?.find(
                                    (item) =>
                                        Number(
                                            item.questionNumber
                                        ) === index + 1
                                );

                            return (
                                <div
                                    key={index}
                                    className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
                                >

                                    {/* Question */}
                                    <p className="text-blue-400 font-semibold mb-3">
                                        Question {index + 1}
                                    </p>

                                   <div className="text-lg font-semibold mb-5">
    <MarkdownContent>
        {String(question ?? "")
            .replace(/^\s*\d+[.)]\s*/, "")
            .trim()}
    </MarkdownContent>
</div>


                                    {/* Answer */}
                                    <div className="bg-slate-800 rounded-xl p-5 mb-5">

                                        <p className="text-sm text-slate-400 mb-2">
                                            Your Answer
                                        </p>

                                        <p className="text-slate-200 whitespace-pre-line">
                                            {
                                                interview.answers?.[
                                                    index
                                                ] || "No answer"
                                            }
                                        </p>

                                    </div>


                                    {/* AI Evaluation */}

                              
{/* AI Evaluation */}
{evaluation && (
    <div className="border-t border-slate-700 pt-5 space-y-5">

        {/* Score and feedback */}
        <div>
            <div className="flex items-center justify-between mb-3">
                <p className="text-sm text-slate-400">
                    AI Evaluation
                </p>

                <p className="text-xl font-bold text-blue-400">
                    {evaluation.score}/10
                </p>
            </div>

            <MarkdownContent>
    {evaluation.feedback}
</MarkdownContent>
        </div>

        {/* AI Suggested Answer */}
        {evaluation.suggestedAnswer && (
            <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-5">
                <h5 className="font-semibold text-violet-300 mb-3">
                    ✨ AI Suggested Answer
                </h5>

                <MarkdownContent>
    {evaluation.suggestedAnswer}
</MarkdownContent>
            </div>
        )}

        {/* Key Learning Point */}
        {evaluation.keyLearningPoint && (
            <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-5">
                <h5 className="font-semibold text-blue-300 mb-3">
                    💡 Key Learning Point
                </h5>

                <MarkdownContent>
    {evaluation.keyLearningPoint}
</MarkdownContent>
            </div>
        )}

    </div>
)}

                                </div>
                            );
                        }
                    )}

                </div>

            </main>

        </div>
    );
}

export default InterviewDetails;