import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Dashboard() {
    const navigate = useNavigate();

    // -----------------------------
    // Logged-in user
    // -----------------------------
    let user = null;

    try {
        const savedUser = localStorage.getItem("user");

        if (savedUser) {
            user = JSON.parse(savedUser);
        }
    } catch {
        console.log("Invalid user data in localStorage");
    }

    // -----------------------------
    // Dashboard statistics
    // -----------------------------
    const [stats, setStats] = useState({
        totalInterviews: 0,
        averageScore: 0,
        questionsAnswered: 0,
        bestScore: 0
    });

    // -----------------------------
    // Recent interviews
    // -----------------------------
    const [recentInterviews, setRecentInterviews] = useState([]);

    // -----------------------------
    // Loading state
    // -----------------------------
    const [loading, setLoading] = useState(true);

    // -----------------------------
    // Fetch dashboard data
    // -----------------------------
    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const token = localStorage.getItem("token");

                // No token → go to login
                if (!token) {
                    navigate("/login");
                    return;
                }

                const response = await axios.get(
                    "http://https://ai-mock-interview-backend-b7eb.onrender.com/api/interviews/dashboard",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                console.log("Dashboard Data:", response.data);

                // Backend currently returns "stats".
                // "statistics" is also supported just in case.
                const dashboardStats =
                    response.data.statistics ||
                    response.data.stats ||
                    {};

                // Update statistics
                setStats({
                    totalInterviews:
                        Number(dashboardStats.totalInterviews || 0),

                    averageScore:
                        Number(dashboardStats.averageScore || 0),

                    questionsAnswered:
                        Number(dashboardStats.questionsAnswered || 0),

                    bestScore:
                        Number(dashboardStats.bestScore || 0)
                });

                // Update recent interviews
                setRecentInterviews(
                    response.data.recentInterviews || []
                );

            } catch (error) {
                console.log("Dashboard Error:");
                console.log(error);

                // If token is invalid/expired
                if (error.response?.status === 401) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");

                    navigate("/login");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [navigate]);

    // -----------------------------
    // Logout
    // -----------------------------
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login");
    };

    // -----------------------------
    // Loading screen
    // -----------------------------
    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
                <div className="text-center">
                    <div className="text-4xl mb-4">
                        🤖
                    </div>

                    <h2 className="text-2xl font-bold">
                        Loading Dashboard...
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

            {/* =====================================
                NAVBAR
            ====================================== */}
            <nav className="border-b border-slate-800 bg-slate-950/90 backdrop-blur">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

                    {/* Logo */}
                    <h1 className="text-2xl font-bold">
                        <span className="text-blue-500">
                            AI
                        </span>{" "}
                        Mock Interview
                    </h1>

                    {/* User section */}
                    <div className="flex items-center gap-4">

                        <div className="hidden sm:block text-right">
                            <p className="text-sm font-semibold">
                                {user?.email || "Shubham"}
                            </p>

                            <p className="text-xs text-slate-400">
    {recentInterviews[0]?.role || "Aspiring Software Developer"}
</p>
                        </div>

                        {/* Avatar */}
                        <div className="bg-blue-600 w-10 h-10 rounded-full flex items-center justify-center font-bold">
                            {user?.name
                                ? user.name.charAt(0).toUpperCase()
                                : "S"}
                        </div>

                        {/* Logout */}
                        <button
                            onClick={handleLogout}
                            className="text-sm text-red-400 hover:text-red-300 transition cursor-pointer"
                        >
                            Logout
                        </button>
                    </div>

                </div>
            </nav>


            {/* =====================================
                MAIN
            ====================================== */}
            <main className="max-w-7xl mx-auto px-6 py-10">

                {/* =================================
                    WELCOME SECTION
                ================================== */}
                <div className="mb-10">

                    <p className="text-blue-400 font-medium mb-2">
                        Welcome back 👋
                    </p>

                    <h2 className="text-4xl font-bold mb-3">
                        Ready for your next interview?
                    </h2>

                    <p className="text-slate-400 max-w-2xl">
                        Practice with AI-generated interview questions,
                        improve your answers, and track your performance.
                    </p>

                </div>


                {/* =================================
                    START INTERVIEW CARD
                ================================== */}
                <div className="relative overflow-hidden rounded-3xl bg-violet-700 p-8 mb-10 shadow-2xl">

                    {/* Decorative circles */}
                    <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/10 rounded-full blur-2xl"></div>

                    <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-purple-300/10 rounded-full blur-2xl"></div>


                    <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">

                        <div>

                            <p className="text-blue-100 text-sm mb-2">
                                AI POWERED PRACTICE
                            </p>

                            <h3 className="text-3xl font-bold mb-3">
                                Start a Mock Interview
                            </h3>

                            <p className="text-blue-100 max-w-xl">
                                Choose your role, difficulty, and interview
                                type to begin your personalized AI interview.
                            </p>

                        </div>


                        {/* Start Interview button */}
                        <button
                            onClick={() =>
                                navigate("/interview-setup")
                            }
                            className="bg-white text-indigo-700 px-7 py-3 rounded-xl font-semibold hover:bg-slate-200 transition shadow-lg cursor-pointer"
                        >
                            Start Interview →
                        </button>

                    </div>
                </div>


                {/* =================================
                    STATISTICS
                ================================== */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">

                    {/* Total Interviews */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-blue-500 transition">

                        <p className="text-slate-400 text-sm mb-2">
                            Interviews Completed
                        </p>

                        <h3 className="text-3xl font-bold">
                            {stats.totalInterviews}
                        </h3>

                        <p className="text-blue-400 text-sm mt-2">
                            Keep practicing
                        </p>

                    </div>


                    {/* Average Score */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-purple-500 transition">

                        <p className="text-slate-400 text-sm mb-2">
                            Average Score
                        </p>

                        <h3 className="text-3xl font-bold">
                            {Number(stats.averageScore).toFixed(0)}%
                        </h3>

                        <p className="text-purple-400 text-sm mt-2">
                            Based on completed interviews
                        </p>

                    </div>


                    {/* Questions Answered */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-green-500 transition">

                        <p className="text-slate-400 text-sm mb-2">
                            Questions Answered
                        </p>

                        <h3 className="text-3xl font-bold">
                            {stats.questionsAnswered}
                        </h3>

                        <p className="text-green-400 text-sm mt-2">
                            Keep learning
                        </p>

                    </div>


                    {/* Best Score */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-orange-500 transition">

                        <p className="text-slate-400 text-sm mb-2">
                            Best Score
                        </p>

                        <h3 className="text-3xl font-bold">
                            {Number(stats.bestScore).toFixed(0)}%
                        </h3>

                        <p className="text-orange-400 text-sm mt-2">
                            Your best performance
                        </p>

                    </div>

                </div>


                {/* =================================
                    BOTTOM CARDS
                ================================== */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">


                    {/* =================================
                        INTERVIEW TYPES
                    ================================== */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

                        <h3 className="text-xl font-bold mb-6">
                            Choose Interview Type
                        </h3>


                        <div className="grid grid-cols-2 gap-4">

                            {/* Technical */}
                            <div
                                onClick={() =>
                                    navigate("/interview-setup")
                                }
                                className="p-5 rounded-xl bg-slate-800 hover:bg-slate-700 cursor-pointer transition"
                            >

                                <div className="text-2xl mb-3">
                                    💻
                                </div>

                                <h4 className="font-semibold">
                                    Technical
                                </h4>

                                <p className="text-sm text-slate-400 mt-1">
                                    Coding & technical questions
                                </p>

                            </div>


                            {/* HR */}
                            <div
                                onClick={() =>
                                    navigate("/interview-setup")
                                }
                                className="p-5 rounded-xl bg-slate-800 hover:bg-slate-700 cursor-pointer transition"
                            >

                                <div className="text-2xl mb-3">
                                    🗣️
                                </div>

                                <h4 className="font-semibold">
                                    HR Interview
                                </h4>

                                <p className="text-sm text-slate-400 mt-1">
                                    Communication & HR questions
                                </p>

                            </div>


                            {/* Mixed */}
                            <div
                                onClick={() =>
                                    navigate("/interview-setup")
                                }
                                className="p-5 rounded-xl bg-slate-800 hover:bg-slate-700 cursor-pointer transition"
                            >

                                <div className="text-2xl mb-3">
                                    ⚡
                                </div>

                                <h4 className="font-semibold">
                                    Mixed
                                </h4>

                                <p className="text-sm text-slate-400 mt-1">
                                    Technical + HR questions
                                </p>

                            </div>


                            {/* AI Practice */}
                            <div
                                onClick={() =>
                                    navigate("/interview-setup")
                                }
                                className="p-5 rounded-xl bg-slate-800 hover:bg-slate-700 cursor-pointer transition"
                            >

                                <div className="text-2xl mb-3">
                                    🤖
                                </div>

                                <h4 className="font-semibold">
                                    AI Practice
                                </h4>

                                <p className="text-sm text-slate-400 mt-1">
                                    Personalized AI interview
                                </p>

                            </div>

                        </div>
                    </div>


                    {/* =================================
                        RECENT INTERVIEWS
                    ================================== */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

                        <div className="flex items-center justify-between mb-6">

                            <h3 className="text-xl font-bold">
                                Recent Interviews
                            </h3>

                           <button
                             onClick={() =>
                             navigate("/interview-history")
                                  }
                                  className="text-blue-400 text-sm hover:text-blue-300 cursor-pointer"
                                     >
                               View All
                           </button>

                        </div>


                        {/* No interviews */}
                        {recentInterviews.length === 0 ? (

                            <div className="flex flex-col items-center justify-center py-10">

                                <div className="text-5xl mb-4">
                                    📊
                                </div>

                                <h4 className="text-lg font-semibold mb-2">
                                    No interviews yet
                                </h4>

                                <p className="text-slate-400 text-center text-sm">
                                    Complete your first mock interview and
                                    your results will appear here.
                                </p>

                            </div>

                        ) : (

                            /* Interviews available */
                            <div className="space-y-4">

                                {recentInterviews.map((interview) => (

                                    <div
                                        key={interview.id}
                                        className="bg-slate-800 rounded-xl p-4 hover:bg-slate-700 transition"
                                    >

                                        <div className="flex items-center justify-between">

                                            {/* Interview information */}
                                            <div>

                                                <h4 className="font-semibold">
                                                    {interview.role}
                                                </h4>

                                                <p className="text-sm text-slate-400 mt-1">
                                                    {interview.interview_type}
                                                    {" • "}
                                                    {interview.difficulty}
                                                    {" • "}
                                                    {interview.question_count}
                                                    {" questions"}
                                                </p>

                                            </div>


                                            {/* Score */}
                                            <div className="text-right">

                                                <p className="text-lg font-bold text-blue-400">
                                                    {Number(
                                                        interview.total_score || 0
                                                    ).toFixed(0)}%
                                                </p>

                                                <p className="text-xs text-slate-500">
                                                    Completed
                                                </p>

                                            </div>

                                        </div>

                                    </div>

                                ))}

                            </div>
                        )}

                    </div>

                </div>

            </main>

        </div>
    );
}

export default Dashboard;