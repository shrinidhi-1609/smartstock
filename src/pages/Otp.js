import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart3, Shield, ArrowRight } from "lucide-react";

export default function Otp() {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const email = localStorage.getItem("pendingEmail") || "";

  const handleVerify = async () => {
    if (!otp || otp.length < 4) {
      setError("Please enter the OTP!");
      return;
    }
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/verify-otp`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp }),
        }
      );
      const message = await response.text();
      if (response.ok) {
        localStorage.removeItem("pendingEmail");
        alert("Registration successful! Please login.");
        navigate("/login");
      } else {
        setError(message || "Invalid OTP. Please try again!");
      }
    } catch (err) {
      setError("Server error. Please try again!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4"
      style={{
        background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)"
      }}>
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="p-2.5 rounded-2xl"
            style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)" }}>
            <BarChart3 size={22} className="text-white" />
          </div>
          <p className="text-white font-bold text-lg">SmartStock</p>
        </div>

        {/* Card */}
        <div className="rounded-3xl p-8"
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
            backdropFilter: "blur(20px)",
            boxShadow: "0 25px 50px rgba(0,0,0,0.4)"
          }}>

          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: "linear-gradient(135deg, #10b981, #059669)" }}>
              <Shield size={28} className="text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white">
              Verify OTP
            </h2>
            <p className="text-sm mt-2" style={{ color: "#94a3b8" }}>
              OTP sent to
            </p>
            <p className="text-sm font-semibold"
              style={{ color: "#93c5fd" }}>
              {email}
            </p>
          </div>

          {/* OTP Input - Fixed! */}
          <div className="mb-6">
            <label className="text-xs font-semibold mb-2 block uppercase tracking-wider"
              style={{ color: "#64748b" }}>
              Enter OTP
            </label>

            {/* ✅ Fix 1: autoComplete off - No browser popup! */}
            {/* ✅ Fix 2: placeholder simple-ஆ மாத்தினேன்! */}
            <input
              type="text"
              placeholder="••••••"
              value={otp}
              onChange={e => {
                setOtp(e.target.value.replace(/[^0-9]/g, "").slice(0, 6));
                setError("");
              }}
              onKeyDown={e => e.key === "Enter" && handleVerify()}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck="false"
              name="otp-field"
              id="otp-field"
              className="w-full px-4 py-4 rounded-xl text-white text-center text-3xl font-bold outline-none"
              style={{
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.1)",
                letterSpacing: "0.8em",
                caretColor: "#3b82f6"
              }}
            />

            {/* OTP Length Indicator */}
            <div className="flex justify-center gap-2 mt-3">
              {[1,2,3,4,5,6].map(i => (
                <div key={i}
                  className="w-2 h-2 rounded-full transition-all duration-200"
                  style={{
                    background: i <= otp.length
                      ? "#10b981"
                      : "rgba(255,255,255,0.15)"
                  }} />
              ))}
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
            onClick={handleVerify}
            disabled={loading || otp.length < 4}
            className="w-full py-4 rounded-xl font-semibold text-white text-sm flex items-center justify-center gap-2 transition-all"
            style={{
              background: loading || otp.length < 4
                ? "rgba(16,185,129,0.3)"
                : "linear-gradient(135deg, #10b981, #059669)",
              boxShadow: otp.length >= 4
                ? "0 10px 30px rgba(16,185,129,0.3)"
                : "none",
              cursor: otp.length < 4 ? "not-allowed" : "pointer"
            }}>
            {loading ? "Verifying..." : (
              <>Verify OTP <ArrowRight size={16} /></>
            )}
          </button>

          <p className="text-center mt-4 text-sm"
            style={{ color: "#475569" }}>
            Didn't receive OTP?{" "}
            <button
              className="font-semibold"
              style={{ color: "#93c5fd" }}
              onClick={() => navigate("/register")}>
              Register Again
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}