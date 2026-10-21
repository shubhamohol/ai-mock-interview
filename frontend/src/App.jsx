import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import InterviewSetup from "./pages/InterviewSetup";
import Interview from "./pages/Interview";
import Result from "./pages/Result";
import InterviewHistory from "./pages/InterviewHistory";
import InterviewDetails from "./pages/InterviewDetails";

function App() {
    return (
        <BrowserRouter>

            <Routes>

                <Route
                    path="/"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
    path="/interview"
    element={
        <ProtectedRoute>
            <Interview />
        </ProtectedRoute>
    }
/>

<Route
    path="/result"
    element={
        <ProtectedRoute>
            <Result />
        </ProtectedRoute>
    }
/>

                <Route
    path="/interview-setup"
    element={
        <ProtectedRoute>
            <InterviewSetup />
        </ProtectedRoute>
    }
/>

<Route
    path="/interview-history"
    element={
        <ProtectedRoute>
            <InterviewHistory />
        </ProtectedRoute>
    }
/>

<Route
    path="/interview-history/:id"
    element={
        <ProtectedRoute>
            <InterviewDetails />
        </ProtectedRoute>
    }
/>

<Route
    path="/result/:id"
    element={
        <ProtectedRoute>
            <Result />
        </ProtectedRoute>
    }
/>

            </Routes>

        </BrowserRouter>
    );
}

export default App;