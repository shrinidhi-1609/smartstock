import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3, Eye, EyeOff,
  Lock, Mail, Phone, ShieldCheck, User, Users, Sun, Moon,
  PackageSearch, BrainCircuit, BellRing, LineChart, Package, Box
} from "lucide-react";

// ---- Theme tokens (matches Dashboard/Register/LandingPage) ----
const THEMES = {
  light: {
    pageBg: "linear-gradient(135deg, #faf5ee 0%, #f3e8d8 60%, #faf5ee 100%)",
    cardBg: "#ffffff",
    cardBorder: "#efe3d4",
    cardShadow: "0 20px 50px rgba(90, 62, 40, 0.10)",
    textPrimary: "#2c2420",
    textSecondary: "#8a7866",
    textMuted: "#b3a494",
    inputBg: "rgba(184, 98, 46, 0.05)",
    inputBorder: "rgba(184, 98, 46, 0.18)",
    accent: "#b8622e",
    accentSoft: "#f3e3d4",
    accentGradient: "linear-gradient(135deg, #cd853f, #a0522d)",
    toggleBg: "#f3e3d4",
    toggleIcon: "#b8622e",
    iconMuted: "#c3a98d",
    tabBg: "#f3e3d4",
    featureDotBg: "rgba(184,98,46,0.12)",
    featureDotBorder: "rgba(184,98,46,0.25)",
    featureIconGrad: "linear-gradient(145deg, #d9915a, #a05a26)",
    featureIconShadow: "0 6px 14px rgba(160,90,38,0.35), inset 0 1px 1px rgba(255,255,255,0.4), inset 0 -2px 3px rgba(0,0,0,0.15)",
    decorIcon: "#99725314",
    decorIcon2: "#9972530f",
  },
  dark: {
    pageBg: "linear-gradient(135deg, #1a1613 0%, #241d16 60%, #1a1613 100%)",
    cardBg: "rgba(255,255,255,0.05)",
    cardBorder: "rgba(255,255,255,0.1)",
    cardShadow: "0 25px 50px rgba(0,0,0,0.4)",
    textPrimary: "#f2e9df",
    textSecondary: "#a89a8c",
    textMuted: "#786a5d",
    inputBg: "rgba(255,255,255,0.07)",
    inputBorder: "rgba(255,255,255,0.1)",
    accent: "#e08a4f",
    accentSoft: "#3a2c1f",
    accentGradient: "linear-gradient(135deg, #e08a4f, #a0522d)",
    toggleBg: "#3a322c",
    toggleIcon: "#e08a4f",
    iconMuted: "#786a5d",
    tabBg: "rgba(255,255,255,0.05)",
    featureDotBg: "rgba(224,138,79,0.15)",
    featureDotBorder: "rgba(224,138,79,0.2)",
    featureIconGrad: "linear-gradient(145deg, #f0a566, #b5652c)",
    featureIconShadow: "0 6px 16px rgba(0,0,0,0.45), inset 0 1px 1px rgba(255,255,255,0.25), inset 0 -2px 3px rgba(0,0,0,0.3)",
    decorIcon: "#d9a87714",
    decorIcon2: "#d9a8770a",
  },
};

export default function Login() {
  const [selectedRole, setSelectedRole] = useState("ADMIN"); // "ADMIN" | "STAFF"
  const navigate = useNavigate();
  const [isDark, setIsDark] = useState(() => {
    try {
      return document.documentElement.getAttribute("data-theme") === "dark";
    } catch {
      return false;
    }
  });
  const t = isDark ? THEMES.dark : THEMES.light;
  const toggleTheme = () => {
    setIsDark(prev => {
      const next = !prev;
      try {
        document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
      } catch {}
      return next;
    });
  };

  // ── Staff (email/password) state ──────────────────────────────
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // ── Admin (phone/OTP) state ────────────────────────────────────
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [devOtpHint, setDevOtpHint] = useState(""); // 🔑 DEMO MODE ONLY

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const validateEmail = (val) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  const validatePhone = (val) =>
    /^[6-9]\d{9}$/.test(val.trim());

  // ── Common: after successful login (either flow), save + navigate ──
  const finishLogin = async (data, identifierForUserFetch, isPhone) => {
    localStorage.setItem("role", data.role || "ADMIN");
    localStorage.setItem("userId", data.id);
    localStorage.setItem("isLoggedIn", "true");

    if (isPhone) {
      localStorage.setItem("userPhone", identifierForUserFetch);
    } else {
      localStorage.setItem("userEmail", identifierForUserFetch);
    }

    // Fetch full user details
    try {
      const url = isPhone
        ? `${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/user-by-phone?phone=${encodeURIComponent(identifierForUserFetch)}`
        : `${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/user?email=${encodeURIComponent(identifierForUserFetch)}`;
      const userRes = await fetch(url);
      if (userRes.ok) {
        const userData = await userRes.json();
        localStorage.setItem("userData", JSON.stringify(userData));
      }
    } catch (e) {
      console.warn("Could not fetch user details:", e);
    }

    // Clear old branch selection
    localStorage.removeItem("activeBranch");

    const actualRole = data.role || "ADMIN";
    if (actualRole === "STAFF" && data.assignedBranchName) {
      localStorage.setItem("assignedBusinessType", data.assignedBusinessType || "");
      localStorage.setItem("assignedBranchName", data.assignedBranchName || "");
      localStorage.setItem("activeBranch", data.assignedBranchName);
      localStorage.setItem("activeBusinessType", data.assignedBusinessType || "");
      navigate("/dashboard");
    } else {
      navigate("/select-branch");
    }
  };

  // ── STAFF: email/password login (unchanged flow) ────────────────
  const handleStaffLogin = async () => {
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

      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (response.ok && data.message === "Login Success") {
        const actualRole = data.role || "ADMIN";
        if (actualRole !== "STAFF") {
          setError("Idhu Admin account. Please select 'Admin Login' and try again.");
          setLoading(false);
          return;
        }
        await finishLogin(data, email, false);
      } else {
        setError(data.message || "Invalid email or password");
      }
    } catch (err) {
      console.error(err);
      setError("Server error. Make sure backend is running on port 8080.");
    } finally {
      setLoading(false);
    }
  };

  // ── ADMIN: send OTP ──────────────────────────────────────────────
  const sendOtp = async () => {
    setError("");
    if (!validatePhone(phone)) {
      setError("Enter a valid 10-digit phone number");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/send-login-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone.trim() }),
      });
      const data = await res.json();

      if (res.ok) {
        setOtpSent(true);
        // 🔑 DEMO MODE: backend response-la OTP kittiyathu, screen-la kaattarom.
        // Production launch-ku, idha remove pண்ணி real SMS gateway integrate pண்ணனும்.
        setDevOtpHint(data.demoOtp || "");
      } else {
        setError(data.message || data || "Phone number not registered");
      }
    } catch (err) {
      console.error(err);
      setError("Server error. Make sure backend is running on port 8080.");
    } finally {
      setLoading(false);
    }
  };

  // ── ADMIN: verify OTP ─────────────────────────────────────────────
  const verifyOtp = async () => {
    setError("");
    if (!otp.trim()) {
      setError("Enter the OTP");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/verify-login-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone.trim(), otp: otp.trim() }),
      });
      const data = await res.json();

      if (res.ok && data.message === "Login Success") {
        if (data.role === "STAFF") {
          setError("Idhu Staff account. Please select 'Staff Login' and try again.");
          setLoading(false);
          return;
        }
        await finishLogin(data, phone.trim(), true);
      } else {
        setError(data.message || data || "Invalid OTP");
      }
    } catch (err) {
      console.error(err);
      setError("Server error.");
    } finally {
      setLoading(false);
    }
  };

  const resetAdminFlow = () => {
    setOtpSent(false);
    setOtp("");
    setDevOtpHint("");
    setError("");
  };

  return (
    <div className="min-h-screen flex relative"
      style={{ background: t.pageBg, transition: "background 0.3s ease", overflow: "hidden" }}>

      {/* Decorative background icons — matches LandingPage */}
      <Package size={340} strokeWidth={1}
        style={{ position: "absolute", top: -60, right: -40, color: t.decorIcon, transform: "rotate(12deg)", pointerEvents: "none" }} />
      <Box size={260} strokeWidth={1}
        style={{ position: "absolute", bottom: -50, left: -30, color: t.decorIcon2, transform: "rotate(-10deg)", pointerEvents: "none" }} />

      {/* Theme toggle */}
      <button
        onClick={toggleTheme}
        aria-label="Toggle theme"
        className="absolute top-5 right-5 p-3 rounded-full transition-colors"
        style={{ background: t.toggleBg, zIndex: 2 }}
      >
        {isDark
          ? <Sun size={20} style={{ color: t.toggleIcon }} />
          : <Moon size={20} style={{ color: t.toggleIcon }} />}
      </button>

      {/* Left Side */}
      <div className="hidden lg:flex flex-1 flex-col justify-center px-16"
        style={{ borderRight: `1px solid ${t.cardBorder}`, position: "relative", zIndex: 1 }}>
        <div className="flex items-center gap-4 mb-12">
          <div className="p-3 rounded-2xl" style={{ background: t.accentGradient }}>
            <BarChart3 size={32} className="text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold" style={{ color: t.textPrimary }}>SmartStock</h1>
            <p style={{ color: t.textSecondary }}>Inventory Management System</p>
          </div>
        </div>
        <div className="space-y-6">
          {[
            { title: "Smart Inventory Tracking", desc: "Real-time stock levels at your fingertips", icon: PackageSearch },
            { title: "AI-Powered Forecasting", desc: "Predict demand before it happens", icon: BrainCircuit },
            { title: "Instant Alerts", desc: "Never run out of stock again", icon: BellRing },
            { title: "Business Analytics", desc: "Make data-driven decisions", icon: LineChart },
          ].map((f, i) => {
            const FIcon = f.icon;
            return (
              <div key={i} className="flex items-start gap-4 group">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:scale-105 group-hover:rotate-[-4deg]"
                  style={{ background: t.featureIconGrad, boxShadow: t.featureIconShadow }}>
                  <FIcon size={19} className="text-white" strokeWidth={2.2} />
                </div>
                <div>
                  <p className="font-semibold" style={{ color: t.textPrimary }}>{f.title}</p>
                  <p className="text-sm" style={{ color: t.textSecondary }}>{f.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Side */}
      <div className="flex-1 flex items-center justify-center px-8" style={{ position: "relative", zIndex: 1 }}>
        <div className="w-full max-w-md">
          <div className="rounded-3xl p-8"
            style={{
              background: t.cardBg,
              border: `1px solid ${t.cardBorder}`,
              backdropFilter: "blur(20px)",
              boxShadow: t.cardShadow
            }}>

            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{ background: t.accentGradient }}>
                <ShieldCheck size={28} className="text-white" />
              </div>
              <h2 className="text-2xl font-bold" style={{ color: t.textPrimary }}>Welcome Back!</h2>
              <p className="mt-1" style={{ color: t.textSecondary }}>Sign in to manage your inventory</p>
            </div>

            {/* Admin / Staff Tabs */}
            <div className="flex gap-2 mb-6 p-1 rounded-xl"
              style={{ background: t.tabBg, border: `1px solid ${t.cardBorder}` }}>
              <button
                type="button"
                onClick={() => { setSelectedRole("ADMIN"); setError(""); }}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all"
                style={{
                  background: selectedRole === "ADMIN" ? t.accentGradient : "transparent",
                  color: selectedRole === "ADMIN" ? "#fff" : t.textSecondary,
                }}>
                <ShieldCheck size={15} /> Admin Login
              </button>
              <button
                type="button"
                onClick={() => { setSelectedRole("STAFF"); setError(""); }}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all"
                style={{
                  background: selectedRole === "STAFF" ? t.accentGradient : "transparent",
                  color: selectedRole === "STAFF" ? "#fff" : t.textSecondary,
                }}>
                <Users size={15} /> Staff Login
              </button>
            </div>

            {/* ══ ADMIN: Phone + OTP ══ */}
            {selectedRole === "ADMIN" && (
              <>
                {!otpSent ? (
                  <div className="mb-2">
                    <label className="text-xs font-semibold mb-2 block uppercase tracking-wider" style={{ color: t.textSecondary }}>
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: t.iconMuted }} />
                      <input
                        type="tel"
                        placeholder="9876543210"
                        value={phone}
                        onChange={e => { setPhone(e.target.value.replace(/[^0-9]/g, "").slice(0, 10)); setError(""); }}
                        onKeyDown={e => e.key === "Enter" && sendOtp()}
                        autoComplete="off"
                        className="w-full pl-11 pr-4 py-3.5 rounded-xl text-sm outline-none"
                        style={{
                          background: t.inputBg,
                          color: t.textPrimary,
                          border: `1px solid ${phone && !validatePhone(phone) ? "rgba(196,90,60,0.5)" : t.inputBorder}`,
                        }}
                      />
                    </div>
                    {phone && !validatePhone(phone) && (
                      <p className="text-xs mt-1" style={{ color: "#c45a3c" }}>Enter a valid 10-digit number</p>
                    )}
                  </div>
                ) : (
                  <>
                    {devOtpHint && (
                      <div className="mb-4 p-3 rounded-xl" style={{ background: "rgba(184,134,11,0.1)", border: "1px solid rgba(184,134,11,0.3)" }}>
                        <p className="text-xs" style={{ color: isDark ? "#d4a54b" : "#96731a" }}>
                          🔧 Demo Mode (SMS gateway pending DLT registration): Your OTP is <strong>{devOtpHint}</strong>
                        </p>
                      </div>
                    )}
                    <div className="mb-2">
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: t.textSecondary }}>
                          Enter OTP
                        </label>
                        <button type="button" onClick={resetAdminFlow} className="text-xs font-semibold" style={{ color: t.accent }}>
                          Change number
                        </button>
                      </div>
                      <div className="relative">
                        <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: t.iconMuted }} />
                        <input
                          type="text"
                          placeholder="6-digit OTP"
                          value={otp}
                          onChange={e => { setOtp(e.target.value.replace(/[^0-9]/g, "").slice(0, 6)); setError(""); }}
                          onKeyDown={e => e.key === "Enter" && verifyOtp()}
                          autoComplete="off"
                          className="w-full pl-11 pr-4 py-3.5 rounded-xl text-sm outline-none"
                          style={{ background: t.inputBg, color: t.textPrimary, border: `1px solid ${t.inputBorder}` }}
                        />
                      </div>
                    </div>
                  </>
                )}
              </>
            )}

            {/* ══ STAFF: Email + Password ══ */}
            {selectedRole === "STAFF" && (
              <>
                <div className="mb-4">
                  <label className="text-xs font-semibold mb-2 block uppercase tracking-wider" style={{ color: t.textSecondary }}>
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: t.iconMuted }} />
                    <input
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={e => { setEmail(e.target.value); setError(""); }}
                      onKeyDown={e => e.key === "Enter" && handleStaffLogin()}
                      autoComplete="off"
                      className="w-full pl-11 pr-4 py-3.5 rounded-xl text-sm outline-none"
                      style={{
                        background: t.inputBg,
                        color: t.textPrimary,
                        border: `1px solid ${email && !validateEmail(email) ? "rgba(196,90,60,0.5)" : t.inputBorder}`,
                      }}
                    />
                  </div>
                  {email && !validateEmail(email) && (
                    <p className="text-xs mt-1" style={{ color: "#c45a3c" }}>Enter a valid email</p>
                  )}
                </div>

                <div className="mb-2">
                  <label className="text-xs font-semibold mb-2 block uppercase tracking-wider" style={{ color: t.textSecondary }}>
                    Password
                  </label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: t.iconMuted }} />
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={e => { setPassword(e.target.value); setError(""); }}
                      onKeyDown={e => e.key === "Enter" && handleStaffLogin()}
                      autoComplete="off"
                      className="w-full pl-11 pr-12 py-3.5 rounded-xl text-sm outline-none"
                      style={{ background: t.inputBg, color: t.textPrimary, border: `1px solid ${t.inputBorder}` }}
                    />
                    <button
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2"
                      style={{ color: t.iconMuted }}>
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div className="text-right mb-6">
                  <button type="button" onClick={() => navigate("/forgot-password")}
                    className="text-xs font-semibold" style={{ color: t.accent }}>
                    Forgot Password?
                  </button>
                </div>
              </>
            )}

            {error && (
              <div className="mt-4 mb-4 p-3 rounded-xl"
                style={{ background: "rgba(196,90,60,0.08)", border: "1px solid rgba(196,90,60,0.25)" }}>
                <p className="text-sm text-center" style={{ color: "#c45a3c" }}>{error}</p>
              </div>
            )}

            {/* Action button */}
            {selectedRole === "ADMIN" ? (
              <button
                onClick={otpSent ? verifyOtp : sendOtp}
                disabled={loading}
                className="w-full py-4 rounded-xl font-semibold text-white text-sm mt-2"
                style={{
                  background: loading ? t.accentSoft : t.accentGradient,
                  boxShadow: "0 10px 30px rgba(184,98,46,0.3)",
                }}>
                {loading ? "Please wait..." : otpSent ? "Verify OTP" : "Send OTP"}
              </button>
            ) : (
              <button
                onClick={handleStaffLogin}
                disabled={loading}
                className="w-full py-4 rounded-xl font-semibold text-white text-sm"
                style={{
                  background: loading ? t.accentSoft : t.accentGradient,
                  boxShadow: "0 10px 30px rgba(184,98,46,0.3)",
                }}>
                {loading ? "Signing in..." : "Sign In as Staff"}
              </button>
            )}

            <p className="text-center mt-5 text-sm" style={{ color: t.textMuted }}>
              Don't have an account?{" "}
              <button onClick={() => navigate("/register")} className="font-semibold" style={{ color: t.accent }}>
                Create Account
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}