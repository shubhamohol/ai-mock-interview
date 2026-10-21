import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

function Interview() {

    const location = useLocation();
    const navigate = useNavigate();

    const {
        role,
        interviewType,
        difficulty,
        questions
    } = location.state || {};

    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answer, setAnswer] = useState("");
    const [answers, setAnswers] = useState([]);
 
    const [isEvaluating, setIsEvaluating] = useState(false);
const [errorMessage, setErrorMessage] = useState("");

    // Check interview data
    if (
        !questions ||
        !Array.isArray(questions) ||
        questions.length === 0
    ) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-6">

                <div className="text-center">

                    <div className="text-5xl mb-4">
                        ⚠️
                    </div>

                    <h1 className="text-2xl font-bold mb-3">
                        Interview Data Not Found
                    </h1>

                    <p className="text-slate-400 mb-6">
                        Please start a new interview.
                    </p>

                    <button
                        onClick={() => navigate("/interview-setup")}
                        className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-xl font-semibold"
                    >
                        Back to Interview Setup
                    </button>

                </div>

            </div>
        );
    }

  

    // Handle Next / Finish
   
const handleNext = async () => {
    setErrorMessage("");

    // Make sure the current answer is not empty
    if (!answer.trim()) {
        setErrorMessage("Please enter your answer before continuing.");
        return;
    }

    // Preserve the current answer, including the final answer
    const updatedAnswers = [...answers];
    updatedAnswers[currentQuestion] = answer.trim();

    setAnswers(updatedAnswers);

    // Move to the next question when more remain
    if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setAnswer("");
        return;
    }

    // Check login token
    const token = localStorage.getItem("token");

    if (!token) {
        navigate("/login");
        return;
    }

    try {
        setIsEvaluating(true);

        // Send all questions and answers to the backend
        const response = await axios.post(
            "http://https://ai-mock-interview-backend-b7eb.onrender.com/api/ai/evaluate",
            {
                role,
                interviewType,
                difficulty,
                questions,
                answers: updatedAnswers
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        // Do not navigate if the backend did not return a result
        if (!response.data?.result) {
            throw new Error("No evaluation result was returned.");
        }

        // Navigate only after the backend confirms success
    navigate(`/result/${response.data.interviewId}`, {
    state: {
        result: response.data.result,
        role,
        interviewType,
        difficulty,
        questions,
        answers: updatedAnswers
    }
});

    } catch (error) {
        console.error("Interview Evaluation Error:", error);

        if (error.response?.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/login");
            return;
        }

        if (error.response?.status === 429) {
            setErrorMessage(
                "The AI service is busy. Please try again later."
            );
        } else if (error.response?.status === 502 ||
                   error.response?.status === 503) {
            setErrorMessage(
                "The AI service could not complete the evaluation. Please try again."
            );
        } else if (error.response) {
            setErrorMessage(
                error.response.data?.message ||
                "Evaluation or result saving failed. Please try again."
            );
       } else if (
    error.message === "No evaluation result was returned."
) {
    setErrorMessage(error.message);
} else {
    setErrorMessage(
        "Cannot connect to the server. Your answers are still on this page. Please check the backend and try again."
    );
}

    } finally {
        setIsEvaluating(false);
    }
};

    // Loading screen while Groq evaluates
    if (isEvaluating) {

        return (
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-6">

                <div className="text-center">

                    <div className="text-5xl mb-5">
                        🤖
                    </div>

                    <h1 className="text-2xl font-bold mb-3">
                        Evaluating Your Interview
                    </h1>

                    <p className="text-slate-400">
                        Groq AI is analyzing your answers...
                    </p>

                </div>

            </div>
        );
    }

    const progress =
        ((currentQuestion + 1) / questions.length) * 100;

    return (
        <div className="min-h-screen bg-slate-950 text-white px-6 py-10">

            <div className="max-w-4xl mx-auto">

                {/* Header */}
                <div className="mb-8">

                    <p className="text-blue-400 font-medium">
                        {role} • {interviewType}
                    </p>

                    <h1 className="text-3xl font-bold mt-2">
                        AI Mock Interview
                    </h1>

                    <p className="text-slate-400 mt-2">
                        Difficulty: {difficulty}
                    </p>

                </div>


                {/* Progress */}
                <div className="mb-6">

                    <div className="flex justify-between text-sm mb-2">

                        <span className="text-slate-400">
                            Question {currentQuestion + 1} of {questions.length}
                        </span>

                        <span className="text-slate-400">
                            {Math.round(progress)}%
                        </span>

                    </div>

                    <div className="w-full bg-slate-800 rounded-full h-2">

                        <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{
                                width: `${progress}%`
                            }}
                        />

                    </div>

                </div>


                {/* Question Card */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">

                    <p className="text-sm text-blue-400 font-medium mb-4">
                        QUESTION {currentQuestion + 1}
                    </p>


                    <h2 className="text-2xl font-bold leading-relaxed">
                        {questions[currentQuestion]
                            .replace(/^\s*\d+[.)]\s*/, "")
                            .trim()}
                    </h2>


                    {/* Answer */}
                    <div className="mt-8">

                        <label className="block text-sm font-medium text-slate-300 mb-3">
                            Your Answer
                        </label>

                        <textarea
                            value={answer}
                            onChange={(e) =>
                                setAnswer(e.target.value)
                            }
                            placeholder="Type your answer here ..."
                            rows="8"
                            className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 resize-none transition"
                        />
                       {errorMessage && (
    <div
        role="alert"
        className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
    >
        {errorMessage}
    </div>
)}
                    </div>


                    {/* Button */}
                    <div className="flex justify-end mt-6">

                       <button
    onClick={handleNext}
    disabled={isEvaluating}
    className="bg-blue-600 hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed px-7 py-3 rounded-xl font-semibold transition cursor-pointer"
>
    {isEvaluating
        ? "Evaluating Your Answers..."
        : currentQuestion === questions.length - 1
            ? "Finish Interview"
            : "Next Question"}
</button>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Interview;