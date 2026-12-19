import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../../hooks/UseAuth";

function Login() {
    const navigate = useNavigate();

    const { login, loading } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            setError("");

            const user = await login(email, password);

            if (user.role === "admin") {
                navigate("/admin");
            } else if (user.role === "user") {
                navigate("/employee");
            } else {
                setError("Invalid user role");
            }

        } catch (error) {
            setError(
                error.response?.data?.message ||
                error.message ||
                "Login failed"
            );
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <form
                onSubmit={handleLogin}
                className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg"
            >
                <h1 className="text-2xl font-bold text-center mb-6">
                    Laxmi Dying Login
                </h1>

                {error && (
                    <p className="text-red-500 mb-4">{error}</p>
                )}

                <input
                    type="email"
                    placeholder="Enter email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border p-3 rounded-lg mb-4"
                    required
                />

                <input
                    type="password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full border p-3 rounded-lg mb-4"
                    required
                />

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading ? "Logging in..." : "Login"}
                </button>
            </form>
        </div>
    );
}

export default Login;