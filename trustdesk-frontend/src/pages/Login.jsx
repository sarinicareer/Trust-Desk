
import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { ShieldCheck, Headset } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "./Login.css";

function Login() {
  const [userType, setUserType] = useState("employee");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const { login, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await login(
        {
          email: email.trim(),
          password,
        },
        userType
      );

      navigate("/dashboard");
    } catch (error) {
      const detail = error.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Login failed. Please check your credentials."
      );
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="login-brand-icon">
            <ShieldCheck size={28} />
          </div>

          <h1>TrustDesk</h1>
          <p>AI-Powered Support Operations</p>
        </div>

        <div className="login-heading">
          <h2>Welcome back</h2>
          <p>Sign in to continue to your workspace.</p>
        </div>

        <div className="login-type-selector">
          <button
            type="button"
            className={userType === "employee" ? "active" : ""}
            onClick={() => {
              setUserType("employee");
              setError("");
            }}
          >
            <Headset size={17} />
            Employee
          </button>

          <button
            type="button"
            className={userType === "customer" ? "active" : ""}
            onClick={() => {
              setUserType("customer");
              setError("");
            }}
          >
            Customer
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="login-field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="login-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          {error && (
            <div className="login-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="login-footer">
          Secure access powered by TrustDesk
        </p>
      </div>
    </div>
  );
}

export default Login;
