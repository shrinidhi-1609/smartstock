import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3, Eye, EyeOff,
  Lock, Mail, ShieldCheck
} from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validateEmail = (val) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  const handleLogin = async () => {
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Enter Email & Password");
      return;
    }
    if (!validateEmail(email)) {
      setError("Enter a valid email address");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:8080/api/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        }
      );
      const message = await response.text();

      if (message === "Login Success") {
        // Fetch user details
        try {
          const userRes = await fetch(
            `http://localhost:8080/api/auth/user?email=${encodeURIComponent(email)}`
          );
          if (userRes.ok) {
            const userData = await userRes.json();
            localStorage.setItem(
              "userData",
              JSON.stringify(userData)
            );
          }
        } catch (e) {
          console.warn("Could not fetch user details:", e);
        }

        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("userEmail", email);

        // Clear old branch selection
        localStorage.removeItem("activeBranch");

        // Go to branch select!
        navigate("/select-branch");

      } else {
        setError(message || "Invalid email or password");
      }
    } catch (err) {
      console.error(err);
      setError(
        "Server error. Make sure backend is running on port 8080."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex"
      style={{
        background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)"
      }}>

      {/* Left Side */}
      <div className="hidden lg:flex flex-1 flex-col justify-center px-16"
        style={{ borderRight: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="flex items-center gap-4 mb-12">
          <div className="p-3 rounded-2xl"
            style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)" }}>
            <BarChart3 size={32} className="text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">
              SmartStock
            </h1>
            <p style={{ color: "#94a3b8" }}>
              Inventory Management System
            </p>
          </div>
        </div>
        <div className="space-y-6">
          {[
            { title: "Smart Inventory Tracking",
              desc: "Real-time stock levels at your fingertips" },
            { title: "AI-Powered Forecasting",
              desc: "Predict demand before it happens" },
            { title: "Instant Alerts",
              desc: "Never run out of stock again" },
            { title: "Business Analytics",
              desc: "Make data-driven decisions" },
          ].map((f, i) => (
            <div key={i} className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  background: "rgba(59,130,246,0.15)",
                  border: "1px solid rgba(59,130,246,0.2)"
                }}>
                <div className="w-2 h-2 rounded-full bg-blue-400" />
              </div>
              <div>
                <p className="text-white font-semibold">{f.title}</p>
                <p className="text-sm" style={{ color: "#64748b" }}>
                  {f.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Side */}
      <div className="flex-1 flex items-center justify-center px-8">
        <div className="w-full max-w-md">
          <div className="rounded-3xl p-8"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              backdropFilter: "blur(20px)",
              boxShadow: "0 25px 50px rgba(0,0,0,0.4)"
            }}>

            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)" }}>
                <ShieldCheck size={28} className="text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">
                Welcome Back!
              </h2>
              <p className="mt-1" style={{ color: "#94a3b8" }}>
                Sign in to manage your inventory
              </p>
            </div>

            {/* Email */}
            <div className="mb-4">
              <label className="text-xs font-semibold mb-2 block uppercase tracking-wider"
                style={{ color: "#64748b" }}>
                Email Address
              </label>
              <div className="relative">
                <Mail size={15}
                  className="absolute left-4 top-1/2 -translate-y-1/2"
                  style={{ color: "#475569" }} />
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={e => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  onKeyDown={e => e.key === "Enter" && handleLogin()}
                  autoComplete="off"
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl text-white text-sm outline-none"
                  style={{
                    background: "rgba(255,255,255,0.07)",
                    border: `1px solid ${
                      email && !validateEmail(email)
                        ? "rgba(239,68,68,0.5)"
                        : "rgba(255,255,255,0.1)"
                    }`,
                  }}
                />
              </div>
              {email && !validateEmail(email) && (
                <p className="text-xs mt-1" style={{ color: "#fca5a5" }}>
                  Enter a valid email
                </p>
              )}
            </div>

            {/* Password */}
            <div className="mb-6">
              <label className="text-xs font-semibold mb-2 block uppercase tracking-wider"
                style={{ color: "#64748b" }}>
                Password
              </label>
              <div className="relative">
                <Lock size={15}
                  className="absolute left-4 top-1/2 -translate-y-1/2"
                  style={{ color: "#475569" }} />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  onKeyDown={e => e.key === "Enter" && handleLogin()}
                  autoComplete="off"
                  className="w-full pl-11 pr-12 py-3.5 rounded-xl text-white text-sm outline-none"
                  style={{
                    background: "rgba(255,255,255,0.07)",
                    border: "1px solid rgba(255,255,255,0.1)"
                  }}
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                  style={{ color: "#64748b" }}>
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl"
                style={{
                  background: "rgba(239,68,68,0.08)",
                  border: "1px solid rgba(239,68,68,0.2)"
                }}>
                <p className="text-sm text-center"
                  style={{ color: "#fca5a5" }}>
                  {error}
                </p>
              </div>
            )}

            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full py-4 rounded-xl font-semibold text-white text-sm"
              style={{
                background: loading
                  ? "rgba(59,130,246,0.4)"
                  : "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                boxShadow: "0 10px 30px rgba(59,130,246,0.3)",
              }}>
              {loading ? "Signing in..." : "Sign In"}
            </button>

            <p className="text-center mt-5 text-sm"
              style={{ color: "#475569" }}>
              Don't have an account?{" "}
              <button
                onClick={() => navigate("/register")}
                className="font-semibold"
                style={{ color: "#93c5fd" }}>
                Create Account
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}