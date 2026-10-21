import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function InterviewHistory() {
    const navigate = useNavigate();

    const [interviews, setInterviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);
    const [deleteError, setDeleteError] = useState("");

    // Fetch interview history from MySQL
    useEffect(() => {
        const fetchInterviewHistory = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    navigate("/login");
                    return;
                }

                const response = await axios.get(
                    "http://https://ai-mock-interview-backend-b7eb.onrender.com/api/interviews/history",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setInterviews(response.data.interviews || []);

            } catch (error) {
                console.log("Interview History Error:", error);

                if (error.response?.status === 401) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    navigate("/login");
                }

            } finally {
                setLoading(false);
            }
        };

        fetchInterviewHistory();
    }, [navigate]);

    // Delete one interview
    const handleDelete = async (event, interview) => {
        // Prevent the interview card from opening
        event.stopPropagation();


        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
            return;
        }

        setDeletingId(interview.id);
        setDeleteError("");

        try {
            await axios.delete(
                `http://https://ai-mock-interview-backend-b7eb.onrender.com/api/interviews/${interview.id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            // Remove the deleted interview from the current list
            setInterviews((currentInterviews) =>
                currentInterviews.filter(
                    (item) => item.id !== interview.id
                )
            );

        } catch (error) {
            console.log("Delete Interview Error:", error);

            if (error.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                navigate("/login");
                return;
            }

            setDeleteError(
                error.response?.data?.message ||
                "Could not delete the interview. Please try again."
            );

        } finally {
            setDeletingId(null);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
                <div className="text-center">
                    <div className="text-4xl mb-4">🤖</div>

                    <h2 className="text-2xl font-bold">
                        Loading Interview History...
                    </h2>

                    <p className="text-slate-400 mt-2">
                        Please wait
                    </p>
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
                        <span className="text-blue-500">AI</span>{" "}
                        Mock Interview
                    </h1>

                    <button
                        onClick={() => navigate("/dashboard")}
                        className="text-blue-400 hover:text-blue-200 transition cursor-pointer"
                    >
                        ← Dashboard
                    </button>

                </div>
            </nav>

            {/* Main */}
            <main className="max-w-6xl mx-auto px-6 py-10">

                {/* Heading */}
                <div className="mb-10">

                    <p className="text-blue-400 font-medium mb-2">
                        Your Practice
                    </p>

                    <h2 className="text-4xl font-bold mb-3">
                        Interview History
                    </h2>

                    <p className="text-slate-400">
                        View all your previous mock interview attempts
                        and their scores.
                    </p>

                </div>

                {/* Delete error */}
                {deleteError && (
                    <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
                        {deleteError}
                    </div>
                )}

                {/* No interviews */}
                {interviews.length === 0 ? (

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center">

                        <div className="text-5xl mb-4">📊</div>

                        <h3 className="text-xl font-bold mb-2">
                            No interviews yet
                        </h3>

                        <p className="text-slate-400 mb-6">
                            Complete your first mock interview
                            to see your history here.
                        </p>

                        <button
                            onClick={() => navigate("/interview-setup")}
                            className="bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-xl font-semibold transition"
                        >
                            Start Interview
                        </button>

                    </div>

                ) : (

                    /* Interview list */
                    <div className="space-y-5">

                        {interviews.map((interview) => (

                            <div
                                key={interview.id}
                                onClick={() =>
                                    navigate(
                                        `/interview-history/${interview.id}`
                                    )
                                }
                                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-blue-500 transition cursor-pointer"
                            >

                                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">

                                    {/* Left side */}
                                    <div>

                                        <h3 className="text-xl font-bold">
                                            {interview.role}
                                        </h3>

                                        <p className="text-slate-400 mt-2">
                                            {interview.interview_type}
                                            {" • "}
                                            {interview.difficulty}
                                            {" • "}
                                            {interview.question_count}
                                            {" questions"}
                                        </p>

                                        <p className="text-sm text-slate-500 mt-2">
                                            {new Date(
                                                interview.created_at
                                            ).toLocaleString()}
                                        </p>

                                    </div>

                                    {/* Right side */}
                                    <div className="flex flex-col items-start md:items-end gap-3">

                                        <div className="text-left md:text-right">

                                            <p className="text-3xl font-bold text-blue-400">
                                                {Number(
                                                    interview.total_score || 0
                                                ).toFixed(0)}%
                                            </p>

                                            <p className="text-sm text-slate-500 mt-1">
                                                Completed
                                            </p>

                                        </div>

                                        {/* Delete button */}
                                        <button
                                            onClick={(event) =>
                                                handleDelete(event, interview)
                                            }
                                            disabled={
                                                deletingId === interview.id
                                            }
                                            className="bg-red-500/10 border border-red-500/30 text-red-200 hover:bg-red-600 hover:text-white px-4 py-2 rounded-lg text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                        >
                                            {deletingId === interview.id
                                                ? "Deleting..."
                                                : " Delete"}
                                        </button>

                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </main>
        </div>
    );
}

export default InterviewHistory;