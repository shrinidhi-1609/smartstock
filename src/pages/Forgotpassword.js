import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3, Lock, Mail, ShieldCheck,
  KeyRound, Eye, EyeOff, ArrowLeft
} from "lucide-react";

export default function ForgotPassword() {
  const [step, setStep] = useState(1); // 1 = enter email, 2 = enter OTP + new password
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validateEmail = (val) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  // ── STEP 1: Request OTP ─────────────────────────────────
  const handleRequestOtp = async () => {
    setError("");
    setSuccess("");

    if (!email.trim() || !validateEmail(email)) {
      setError("Enter a valid email address");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/forgot-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim() }),
        }
      );

      const text = await response.text();

      if (response.ok) {
        setSuccess("OTP sent to your registered email");
        setStep(2);
      } else {
        setError(text || "Failed to send OTP");
      }
    } catch (err) {
      console.error(err);
      setError("Server error. Make sure backend is running on port 8080.");
    } finally {
      setLoading(false);
    }
  };

  // ── STEP 2: Verify OTP + Reset Password ──────────────────
  const handleResetPassword = async () => {
    setError("");
    setSuccess("");

    if (!otp.trim()) {
      setError("Enter the OTP sent to your email");
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/reset-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email.trim(),
            otp: otp.trim(),
            newPassword,
          }),
        }
      );

      const text = await response.text();

      if (response.ok) {
        setSuccess("Password reset successful! Redirecting to login...");
        setTimeout(() => navigate("/login"), 1800);
      } else {
        setError(text || "Failed to reset password");
      }
    } catch (err) {
      console.error(err);
      setError("Server error. Make sure backend is running on port 8080.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center"
      style={{
        background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)"
      }}>

      <div className="w-full max-w-md px-4">
        <div className="rounded-3xl p-8"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            backdropFilter: "blur(20px)",
            boxShadow: "0 25px 50px rgba(0,0,0,0.4)"
          }}>

          <button
            onClick={() => navigate("/login")}
            className="flex items-center gap-1 text-xs font-semibold mb-6"
            style={{ color: "#94a3b8" }}>
            <ArrowLeft size={14} /> Back to Login
          </button>

          <div className="text-center mb-6">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)" }}>
              {step === 1
                ? <ShieldCheck size={28} className="text-white" />
                : <KeyRound size={28} className="text-white" />}
            </div>
            <h2 className="text-2xl font-bold text-white">
              {step === 1 ? "Forgot Password?" : "Reset Password"}
            </h2>
            <p className="mt-1 text-sm" style={{ color: "#94a3b8" }}>
              {step === 1
                ? "Enter your email — we'll send you an OTP"
                : `OTP sent to ${email}`}
            </p>
          </div>

          {/* STEP 1 — Email */}
          {step === 1 && (
            <>
              <div className="mb-6">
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
                    placeholder="Enter your registered email"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setError(""); }}
                    onKeyDown={e => e.key === "Enter" && handleRequestOtp()}
                    autoComplete="off"
                    className="w-full pl-11 pr-4 py-3.5 rounded-xl text-white text-sm outline-none"
                    style={{
                      background: "rgba(255,255,255,0.07)",
                      border: "1px solid rgba(255,255,255,0.1)"
                    }}
                  />
                </div>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-xl"
                  style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                  <p className="text-sm text-center" style={{ color: "#fca5a5" }}>{error}</p>
                </div>
              )}

              <button
                onClick={handleRequestOtp}
                disabled={loading}
                className="w-full py-4 rounded-xl font-semibold text-white text-sm"
                style={{
                  background: loading ? "rgba(59,130,246,0.4)" : "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                  boxShadow: "0 10px 30px rgba(59,130,246,0.3)",
                }}>
                {loading ? "Sending OTP..." : "Send OTP"}
              </button>
            </>
          )}

          {/* STEP 2 — OTP + New Password */}
          {step === 2 && (
            <>
              <div className="mb-4">
                <label className="text-xs font-semibold mb-2 block uppercase tracking-wider"
                  style={{ color: "#64748b" }}>
                  OTP
                </label>
                <div className="relative">
                  <KeyRound size={15}
                    className="absolute left-4 top-1/2 -translate-y-1/2"
                    style={{ color: "#475569" }} />
                  <input
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={e => { setOtp(e.target.value); setError(""); }}
                    autoComplete="off"
                    className="w-full pl-11 pr-4 py-3.5 rounded-xl text-white text-sm outline-none"
                    style={{
                      background: "rgba(255,255,255,0.07)",
                      border: "1px solid rgba(255,255,255,0.1)"
                    }}
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="text-xs font-semibold mb-2 block uppercase tracking-wider"
                  style={{ color: "#64748b" }}>
                  New Password
                </label>
                <div className="relative">
                  <Lock size={15}
                    className="absolute left-4 top-1/2 -translate-y-1/2"
                    style={{ color: "#475569" }} />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={e => { setNewPassword(e.target.value); setError(""); }}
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

              <div className="mb-6">
                <label className="text-xs font-semibold mb-2 block uppercase tracking-wider"
                  style={{ color: "#64748b" }}>
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock size={15}
                    className="absolute left-4 top-1/2 -translate-y-1/2"
                    style={{ color: "#475569" }} />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={e => { setConfirmPassword(e.target.value); setError(""); }}
                    onKeyDown={e => e.key === "Enter" && handleResetPassword()}
                    autoComplete="off"
                    className="w-full pl-11 pr-4 py-3.5 rounded-xl text-white text-sm outline-none"
                    style={{
                      background: "rgba(255,255,255,0.07)",
                      border: "1px solid rgba(255,255,255,0.1)"
                    }}
                  />
                </div>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-xl"
                  style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                  <p className="text-sm text-center" style={{ color: "#fca5a5" }}>{error}</p>
                </div>
              )}

              {success && (
                <div className="mb-4 p-3 rounded-xl"
                  style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)" }}>
                  <p className="text-sm text-center" style={{ color: "#6ee7b7" }}>{success}</p>
                </div>
              )}

              <button
                onClick={handleResetPassword}
                disabled={loading}
                className="w-full py-4 rounded-xl font-semibold text-white text-sm"
                style={{
                  background: loading ? "rgba(59,130,246,0.4)" : "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                  boxShadow: "0 10px 30px rgba(59,130,246,0.3)",
                }}>
                {loading ? "Resetting..." : "Reset Password"}
              </button>

              <button
                onClick={() => { setStep(1); setOtp(""); setNewPassword(""); setConfirmPassword(""); setError(""); }}
                className="w-full mt-3 text-xs font-semibold"
                style={{ color: "#93c5fd" }}>
                Didn't get the OTP? Try a different email
              </button>
            </>
          )}
        </div>

        {/* Success banner shown briefly even in step 1 (e.g. OTP just sent) */}
        {step === 1 && success && (
          <p className="text-center mt-4 text-sm" style={{ color: "#6ee7b7" }}>
            {success}
          </p>
        )}
      </div>
    </div>
  );
}