
import { useState } from "react";
import axios from "axios";

function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    // Check password strength
    const getPasswordStrength = (value) => {
        if (!value) {
            return { score: 0, label: "", color: "" };
        }

        let score = 0;

        if (value.length >= 8) score++;
        if (/[A-Z]/.test(value)) score++;
        if (/[0-9]/.test(value)) score++;
        if (/[^A-Za-z0-9]/.test(value)) score++;

        if (score <= 1) {
            return {
                score,
                label: "Weak",
                color: "bg-red-500",
                textColor: "text-red-400",
            };
        }

        if (score <= 2) {
            return {
                score,
                label: "Medium",
                color: "bg-yellow-500",
                textColor: "text-yellow-400",
            };
        }

        return {
            score,
            label: "Strong",
            color: "bg-green-500",
            textColor: "text-green-400",
        };
    };

    const strength = getPasswordStrength(password);

    // Register user using the existing backend API
    const handleRegister = async (e) => {
        e.preventDefault();

        setMessage("");
        setMessageType("");

        if (password.length < 8) {
            setMessage("Password must contain at least 8 characters.");
            setMessageType("error");
            return;
        }

        try {
            setLoading(true);

            const response = await axios.post(
                "https://ai-mock-interview-backend-b7eb.onrender.com/api/auth/register",
                {
                    name: name.trim(),
                    email: email.trim(),
                    password,
                }
            );

            setMessage(
                response.data.message || "Account created successfully!"
            );
            setMessageType("success");

            setName("");
            setEmail("");
            setPassword("");
            setShowPassword(false);
       
} catch (error) {
    console.error("Registration error:", error);

    if (error.response) {
        setMessage(
            `Server error (${error.response.status}): ${
                error.response.data?.message || "Request failed"
            }`
        );
    } else {
        setMessage(`Connection error: ${error.message}`);
    }

    setMessageType("error");
} finally {
    setLoading(false);
}

    };

    const inputClass =
        "w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 p-3.5 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition duration-300";

    return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-6 py-10 relative overflow-hidden">

            {/* Background glow effects */}
            <div className="absolute -top-32 -left-32 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"></div>

            <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none"></div>

            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/5 rounded-full blur-3xl pointer-events-none"></div>

            {/* Register Card */}
            <div className="relative w-full max-w-xl">

                {/* Logo and title */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                        <span className="text-blue-500">AI</span>{" "}
                        Mock Interview
                    </h1>

                    <p className="text-slate-400 mt-3 text-base sm:text-lg">
                        Turn Every Practice into Progress.
                    </p>

                    {/* Feature highlights */}
                    <div className="mt-5 flex flex-wrap justify-center gap-2">
                        <span className="text-xs text-blue-300 bg-blue-500/10 border border-blue-500/20 rounded-full px-3 py-2">
                            ✨ AI-Powered Questions
                        </span>

                        <span className="text-xs text-purple-300 bg-purple-500/10 border border-purple-500/20 rounded-full px-3 py-2">
                            💡 Instant Feedback
                        </span>

                        <span className="text-xs text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 rounded-full px-3 py-2">
                            📈 Track Progress
                        </span>
                    </div>
                </div>

                {/* Registration card */}
                <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl shadow-blue-950/30 backdrop-blur-xl transition duration-300 hover:border-slate-700">

                    <h2 className="text-2xl sm:text-3xl font-bold text-center mb-2">
                        Create Account
                    </h2>

                    <p className="text-slate-400 text-center text-sm sm:text-base mb-8">
                        Your journey to interview success starts here.
                    </p>

                    <form onSubmit={handleRegister} className="space-y-5">

                        {/* Full name */}
                        <div>
                            <label
                                htmlFor="register-name"
                                className="block text-sm font-semibold text-slate-300 mb-2"
                            >
                                Full Name
                            </label>

                            <input
                                id="register-name"
                                type="text"
                                placeholder="Enter your name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                autoComplete="name"
                                required
                                disabled={loading}
                                className={inputClass}
                            />
                        </div>

                        {/* Email */}
                        <div>
                            <label
                                htmlFor="register-email"
                                className="block text-sm font-semibold text-slate-300 mb-2"
                            >
                                Email Address
                            </label>

                            <input
                                id="register-email"
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoComplete="email"
                                required
                                disabled={loading}
                                className={inputClass}
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label
                                htmlFor="register-password"
                                className="block text-sm font-semibold text-slate-300 mb-2"
                            >
                                Password
                            </label>

                            <div className="relative">
                                <input
                                    id="register-password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Create a password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoComplete="new-password"
                                    minLength={8}
                                    required
                                    disabled={loading}
                                    className={`${inputClass} pr-20`}
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-blue-500 hover:text-blue-400 transition cursor-pointer"
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>

                            {/* Password strength indicator */}
                            {password.length > 0 && (
                                <div className="mt-3">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs text-slate-400">
                                            Password strength
                                        </span>

                                        <span className={`text-xs font-semibold ${strength.textColor}`}>
                                            {strength.label}
                                        </span>
                                    </div>

                                    <div className="flex gap-2">
                                        {[1, 2, 3, 4].map((bar) => (
                                            <div
                                                key={bar}
                                                className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                                                    bar <= strength.score
                                                        ? strength.color
                                                        : "bg-slate-700"
                                                }`}
                                            ></div>
                                        ))}
                                    </div>

                                    <p className="text-xs text-slate-500 mt-2">
                                        Use 8+ characters, uppercase letters, numbers, and symbols.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Success and error messages */}
                        {message && (
                            <div
                                role="status"
                                aria-live="polite"
                                className={`rounded-xl border p-3 text-sm ${
                                    messageType === "success"
                                        ? "border-green-500/30 bg-green-500/10 text-green-300"
                                        : "border-red-500/30 bg-red-500/10 text-red-300"
                                }`}
                            >
                                <p>{message}</p>

                                {messageType === "success" && (
                                    <a
                                        href="/login"
                                        className="inline-block mt-2 font-semibold underline underline-offset-4 hover:text-white"
                                    >
                                        Continue to Login →
                                    </a>
                                )}
                            </div>
                        )}

                        {/* Create account button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="group w-full flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-600 text-white font-semibold py-3.5 rounded-xl transition duration-300 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 cursor-pointer"
                        >
                            {loading ? (
                                <>
                                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                    Creating Account...
                                </>
                            ) : (
                                <>
                                    Create Account
                                    <span className="transition-transform duration-300 group-hover:translate-x-1">
                                        →
                                    </span>
                                </>
                            )}
                        </button>
                    </form>

                    {/* Login link */}
                    <div className="text-center mt-7">
                        <p className="text-slate-400 text-sm sm:text-base">
                            Already have an account?{" "}
                            <a
                                href="/login"
                                className="text-blue-400 hover:text-blue-300 font-semibold transition"
                            >
                                Login
                            </a>
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <p className="text-center text-slate-300 text-sm mt-7">
                    Your AI Partner for Interview Success. 🚀
                </p>
            </div>
        </div>
    );
}

export default Register;
