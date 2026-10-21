import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const [errors, setErrors] = useState({
        email: "",
        password: ""
    });

    const [message, setMessage] = useState("");
  

    const navigate = useNavigate();

    // Login handler
    const handleLogin = async (e) => {
        e.preventDefault();

        setMessage("");

        const trimmedEmail = email.trim();
        const newErrors = {
            email: "",
            password: ""
        };

        // Validate email
        if (!trimmedEmail) {
            newErrors.email = "Please enter your email address.";
        } else if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
        ) {
            newErrors.email = "Please enter a valid email address.";
        }

        // Validate password
        if (!password) {
            newErrors.password = "Please enter your password.";
        }

        setErrors(newErrors);

        if (newErrors.email || newErrors.password) {
            return;
        }

        setLoading(true);

        try {
            const response = await axios.post(
                "http://https://ai-mock-interview-backend-b7eb.onrender.com/api/auth/login",
                {
                    email: trimmedEmail,
                    password
                }
            );

            const token = response.data.token;
            const user = response.data.user;

            if (!token) {
                throw new Error(
                    "The server did not return an authentication token."
                );
            }

            // Save authentication details
            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));

            // Open dashboard
            navigate("/dashboard");
        } catch (error) {
            console.error("Login Error:", error);

            let errorMessage;

            if (error.response?.status === 401) {
                errorMessage =
                    error.response.data?.message ||
                    "Invalid email or password.";
            } else if (!error.response) {
                errorMessage =
                    "Unable to connect to the server. Please try again.";
            } else {
                errorMessage =
                    error.response.data?.message ||
                    error.message ||
                    "Login failed. Please try again.";
            }

            setMessage(errorMessage);
           
        } finally {
            setLoading(false);
        }
    };

    // Shared input styling
    const inputClass = (field) =>
        `w-full bg-slate-800/90 border text-white
        placeholder-slate-500 p-3.5 rounded-xl outline-none
        focus:ring-2 transition duration-200
        ${
            errors[field]
                ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                : "border-slate-700 focus:border-blue-500 focus:ring-blue-500/20"
        }`;

    return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-4 py-10 relative overflow-hidden">

            {/* Background glow effects */}
            <div className="absolute -top-32 -left-32 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />

            <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/5 rounded-full blur-3xl pointer-events-none" />

            {/* Login container */}
            <div className="relative w-full max-w-lg">

                {/* Heading */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                        <span className="text-blue-500">AI</span>{" "}
                        Mock Interview
                    </h1>

                    <p className="text-slate-400 mt-3 text-base sm:text-lg">
                        Prepare smarter. Interview with confidence.
                    </p>
                </div>

                {/* Login card */}
                <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl shadow-blue-950/30 backdrop-blur-xl">

                    <h2 className="text-2xl sm:text-3xl font-bold text-center mb-2">
                        Welcome Back
                    </h2>

                    <p className="text-slate-400 text-center text-sm sm:text-base mb-8">
                        Login to continue your interview preparation
                    </p>

                    {/* Server error message */}
                    {message && (
                        <div
                            role="alert"
                            aria-live="polite"
                            className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-300"
                        >
                            <p>{message}</p>
                        </div>
                    )}

                    {/* Login form */}
                    <form onSubmit={handleLogin} noValidate>

                        {/* Email */}
                        <div className="mb-5">
                            <label
                                htmlFor="login-email"
                                className="block text-sm font-semibold text-slate-300 mb-2"
                            >
                                Email Address
                            </label>

                            <input
                                id="login-email"
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);

                                    setErrors((current) => ({
                                        ...current,
                                        email: ""
                                    }));

                                    setMessage("");
                                }}
                                autoComplete="email"
                                disabled={loading}
                                aria-invalid={Boolean(errors.email)}
                                aria-describedby={
                                    errors.email ? "email-error" : undefined
                                }
                                className={inputClass("email")}
                            />

                            {errors.email && (
                                <p
                                    id="email-error"
                                    className="text-red-400 text-sm mt-2"
                                >
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        {/* Password */}
                        <div className="mb-6">
                            <label
                                htmlFor="login-password"
                                className="block text-sm font-semibold text-slate-300 mb-2"
                            >
                                Password
                            </label>

                            <div className="relative">
                                <input
                                    id="login-password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);

                                        setErrors((current) => ({
                                            ...current,
                                            password: ""
                                        }));

                                        setMessage("");
                                    }}
                                    autoComplete="current-password"
                                    disabled={loading}
                                    aria-invalid={Boolean(errors.password)}
                                    aria-describedby={
                                        errors.password
                                            ? "password-error"
                                            : undefined
                                    }
                                    className={`${inputClass("password")} pr-20`}
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword((current) => !current)
                                    }
                                    disabled={loading}
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-blue-400 hover:text-blue-300 disabled:opacity-50 transition cursor-pointer"
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>

                            {errors.password && (
                                <p
                                    id="password-error"
                                    className="text-red-400 text-sm mt-2"
                                >
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        {/* Login button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="group w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3.5 rounded-xl transition duration-300 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 cursor-pointer"
                        >
                            {loading ? (
                                <>
                                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Logging in...
                                </>
                            ) : (
                                <>
                                    Login
                                    <span className="transition-transform duration-300 group-hover:translate-x-1">
                                        →
                                    </span>
                                </>
                            )}
                        </button>
                    </form>

                    {/* Register link */}
                    <div className="text-center mt-7">
                        <p className="text-slate-400 text-sm sm:text-base">
                            Don't have an account?{" "}

                            <Link
                                to="/register"
                                className="text-blue-400 hover:text-blue-300 font-semibold transition"
                            >
                                Create Account
                            </Link>
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <p className="text-center text-slate-400 text-sm mt-6">
                    Your Journey to Interview Success Starts Here. 🚀
                </p>
            </div>
        </div>
    );
}

export default Login;