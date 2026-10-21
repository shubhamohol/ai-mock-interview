
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import MarkdownContent from "../components/MarkdownContent";

// Convert database JSON fields into arrays safely
const toArray = (value) => {
    if (Array.isArray(value)) {
        return value;
    }

    if (typeof value === "string") {
        try {
            const parsed = JSON.parse(value);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    return [];
};

function Result() {
    const location = useLocation();
    const navigate = useNavigate();
    const { id } = useParams();

    const [interview, setInterview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        let cancelled = false;

        const loadResult = async () => {
            setLoading(true);
            setErrorMessage("");

            // If there is no ID, support the older /result route
            // when navigation state is still available.
            if (!id) {
                const state = location.state;
                const result = state?.result;

                if (result) {
                        setInterview({
                            role: state.role || "Interview",
                            interview_type: state.interviewType || "",
                            difficulty: state.difficulty || "",
                            question_count:
                                state.questions?.length ||
                                result.evaluations?.length ||
                                0,
                            total_score: result.totalScore,
                            overall_feedback: result.overallFeedback,
                            strengths: toArray(result.strengths),
                            improvements: toArray(result.improvements),
                            questions: toArray(state.questions),
                            answers: toArray(state.answers),
                            evaluations: toArray(result.evaluations)
                        });
                } else {
                    setErrorMessage(
                        "Result data is unavailable. Complete an interview or open a saved result."
                    );
                }

                setLoading(false);
                return;
            }

            const token = localStorage.getItem("token");

            if (!token) {
                localStorage.removeItem("user");
                navigate("/login");
                return;
            }

            try {
                // Fetch the saved interview belonging to the logged-in user
                const response = await axios.get(
                    `http://https://ai-mock-interview-backend-b7eb.onrender.com/api/interviews/${id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const savedInterview = response.data?.interview;

                if (!savedInterview) {
                    throw new Error("Interview result was not found.");
                }

                if (!cancelled) {
                    setInterview({
                        ...savedInterview,
                        strengths: toArray(savedInterview.strengths),
                        improvements: toArray(savedInterview.improvements),
                        questions: toArray(savedInterview.questions),
                        answers: toArray(savedInterview.answers),
                        evaluations: toArray(savedInterview.evaluations)
                    });
                }
            } catch (error) {
                console.error("Load Result Error:", error);

                if (error.response?.status === 401) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    navigate("/login");
                    return;
                }

                if (!cancelled) {
                    if (error.response?.status === 404) {
                        setErrorMessage(
                            "This interview was not found or is not available to your account."
                        );
                    } else {
                        setErrorMessage(
                            error.response?.data?.message ||
                            error.message ||
                            "Failed to load the interview result. Please try again."
                        );
                    }
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadResult();

        return () => {
            cancelled = true;
        };
    }, [id, location.state, navigate]);

    // Loading screen
    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-6">
                <div className="text-center">
                    <div className="text-5xl mb-5">🤖</div>
                    <h1 className="text-2xl font-bold">
                        Loading Interview Result...
                    </h1>
                    <p className="text-slate-400 mt-2">
                        Please wait while we retrieve your result.
                    </p>
                </div>
            </div>
        );
    }

    // Error screen
    if (errorMessage || !interview) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-6">
                <div className="text-center max-w-lg">
                    <div className="text-5xl mb-4">⚠️</div>

                    <h1 className="text-2xl font-bold mb-3">
                        Unable to Open Result
                    </h1>

                    <p className="text-slate-400 mb-6">
                        {errorMessage || "Interview result not found."}
                    </p>

                    <button
                        onClick={() => navigate("/interview-history")}
                        className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-xl font-semibold"
                    >
                        Back to Interview History
                    </button>
                </div>
            </div>
        );
    }

    const score = Number(interview.total_score ?? 0);

    return (
        <div className="min-h-screen bg-slate-950 text-white px-6 py-10">
            <div className="max-w-5xl mx-auto">

                {/* Header */}
                <div className="text-center mb-10">
                    <p className="text-blue-400 font-medium">
                        INTERVIEW COMPLETED
                    </p>

                    <h1 className="text-4xl font-bold mt-2">
                        Your Interview Result
                    </h1>

                    <p className="text-slate-400 mt-3">
                        {interview.role} • {interview.interview_type} •{" "}
                        {interview.difficulty}
                    </p>

                    <p className="text-slate-500 text-sm mt-2">
                        {interview.question_count} questions
                    </p>
                </div>

                {/* Score */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center mb-8">
                    <p className="text-slate-400 mb-3">
                        Overall Score
                    </p>

                    <h2 className="text-6xl font-bold text-blue-400">
                        {Number.isFinite(score) ? score.toFixed(0) : 0}%
                    </h2>

                    <p className="text-slate-400 mt-3">
                        Keep practicing to improve your score.
                    </p>
                </div>

                {/* Overall Feedback */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 mb-8">
                    <h2 className="text-2xl font-bold mb-4">
                        Overall Feedback
                    </h2>

                    <p className="text-slate-300 leading-relaxed">
                        {interview.overall_feedback ||
                            "No overall feedback is available."}
                    </p>
                </div>

                {/* Strengths and Improvements */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <h2 className="text-xl font-bold text-green-400 mb-4">
                            Strengths
                        </h2>

                        <div className="space-y-3">
                            {interview.strengths.length > 0 ? (
                                interview.strengths.map((strength, index) => (
                                    <div
                                        key={index}
                                        className="bg-slate-800 rounded-xl p-4 text-slate-300"
                                    >
                                        ✓ {strength}
                                    </div>
                                ))
                            ) : (
                                <p className="text-slate-400">
                                    No strengths recorded.
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <h2 className="text-xl font-bold text-orange-400 mb-4">
                            Areas for Improvement
                        </h2>

                        <div className="space-y-3">
                            {interview.improvements.length > 0 ? (
                                interview.improvements.map(
                                    (improvement, index) => (
                                        <div
                                            key={index}
                                            className="bg-slate-800 rounded-xl p-4 text-slate-300"
                                        >
                                            → {improvement}
                                        </div>
                                    )
                                )
                            ) : (
                                <p className="text-slate-400">
                                    No improvements recorded.
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Question Evaluation */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 mb-8">
                    <h2 className="text-2xl font-bold mb-6">
                        Question-by-Question Evaluation
                    </h2>

                    <div className="space-y-5">
                        {interview.evaluations.length > 0 ? (
                            interview.evaluations.map(
                                (evaluation, index) => (
                                 <div
    key={index}
    className="bg-slate-800 rounded-2xl p-5"
>
    {/* Question heading and score */}
    <div className="flex items-center justify-between gap-4 mb-4">
        <h3 className="font-semibold text-lg">
            Question {evaluation.questionNumber ?? index + 1}
        </h3>

        <span className="bg-blue-600 px-3 py-1 rounded-lg text-sm font-semibold shrink-0">
            {evaluation.score ?? 0}/10
        </span>
    </div>

    {/* Original question */}
    {interview.questions?.[index] && (
        <div className="mb-4">
            <h4 className="text-sm font-semibold text-blue-400 mb-2">
                Interview Question
            </h4>

            <MarkdownContent>
    {String(interview.questions[index] ?? "")
        .replace(/^\s*\d+[.)]\s*/, "")
        .trim()}
</MarkdownContent>
        </div>
    )}

    {/* Candidate answer */}
    {interview.answers?.[index] && (
        <div className="mb-4">
            <h4 className="text-sm font-semibold text-slate-400 mb-2">
                Your Answer
            </h4>

            <p className="text-slate-300 whitespace-pre-line">
                {interview.answers[index]}
            </p>
        </div>
    )}

    {/* AI feedback */}
    <div className="mb-4">
        <h4 className="text-sm font-semibold text-slate-400 mb-2">
            AI Feedback
        </h4>

       <MarkdownContent>
    {evaluation.feedback || "No feedback available."}
</MarkdownContent>
    </div>

    {/* New feature: suggested answer */}
    {evaluation.suggestedAnswer && (
        <div className="mt-4 rounded-xl border border-violet-500/30 bg-violet-500/10 p-4">
            <h4 className="font-semibold text-violet-300 mb-3">
                ✨ AI Suggested Answer
            </h4>

            <MarkdownContent>
    {evaluation.suggestedAnswer}
</MarkdownContent>
        </div>
    )}

    {/* New feature: key learning point */}
    {evaluation.keyLearningPoint && (
        <div className="mt-3 rounded-xl border border-blue-500/20 bg-blue-500/10 p-4">
            <h4 className="font-semibold text-blue-300 mb-2">
                💡 Key Learning Point
            </h4>

           <MarkdownContent>
    {evaluation.keyLearningPoint}
</MarkdownContent>
        </div>
    )}
</div>
                                )
                            )
                        ) : (
                            <p className="text-slate-400">
                                No question evaluations are available.
                            </p>
                        )}
                    </div>
                </div>

                {/* Buttons */}
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                    <button
                        onClick={() => navigate("/interview-setup")}
                        className="bg-blue-600 hover:bg-blue-700 px-7 py-3 rounded-xl font-semibold"
                    >
                        Start New Interview
                    </button>

                    <button
                        onClick={() => navigate("/interview-history")}
                        className="bg-slate-800 hover:bg-slate-700 border border-slate-700 px-7 py-3 rounded-xl font-semibold"
                    >
                        Interview History
                    </button>

                    <button
                        onClick={() => navigate("/dashboard")}
                        className="bg-slate-800 hover:bg-slate-700 border border-slate-700 px-7 py-3 rounded-xl font-semibold"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Result;