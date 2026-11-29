import { useState } from "react";
import { useNavigate } from "react-router-dom";
import FormGuideChatbot from "../components/FormGuideChatbot";

import {
  BarChart3, Eye, EyeOff, Lock,
  User, Mail, Building2, Store,
  ChevronRight, ChevronLeft, Check,
  ShoppingCart, Pill, UtensilsCrossed,
  Shirt, Smartphone, Package,
  BookOpen, LayoutGrid, MapPin,
  Gem, Wrench, ShoppingBag, Wheat,
  Plus, Trash2, Sun, Moon, Box,
  TrendingUp, Boxes, Languages, Sparkles
} from "lucide-react";

// ---- Theme tokens (matches Dashboard/LandingPage: copper/cream light, charcoal dark) ----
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
    inputText: "#2c2420",
    selectBg: "#fff9f1",
    accent: "#b8622e",
    accentSoft: "#f3e3d4",
    accentGradient: "linear-gradient(135deg, #cd853f, #a0522d)",
    toggleBg: "#f3e3d4",
    toggleIcon: "#b8622e",
    iconMuted: "#c3a98d",
    dashedBorder: "rgba(184,98,46,0.3)",
    decorIcon: "#99725314",
    decorIcon2: "#9972530f",
  },
  dark: {
    pageBg: "linear-gradient(135deg, #1a1613 0%, #241d16 60%, #1a1613 100%)",
    cardBg: "rgba(255,255,255,0.04)",
    cardBorder: "rgba(255,255,255,0.08)",
    cardShadow: "0 25px 50px rgba(0,0,0,0.4)",
    textPrimary: "#f2e9df",
    textSecondary: "#a89a8c",
    textMuted: "#786a5d",
    inputBg: "rgba(255,255,255,0.06)",
    inputBorder: "rgba(255,255,255,0.1)",
    inputText: "#f2e9df",
    selectBg: "#2a2119",
    accent: "#e08a4f",
    accentSoft: "#3a2c1f",
    accentGradient: "linear-gradient(135deg, #e08a4f, #a0522d)",
    toggleBg: "#3a322c",
    toggleIcon: "#e08a4f",
    iconMuted: "#786a5d",
    dashedBorder: "rgba(224,138,79,0.35)",
    decorIcon: "#d9a87714",
    decorIcon2: "#d9a8770a",
  },
};

const businessTypes = [
  { id: "supermarket",  label: "Supermarket",  icon: ShoppingCart,    color: "#3b82f6" },
  { id: "pharmacy",     label: "Pharmacy",      icon: Pill,            color: "#10b981" },
  { id: "restaurant",   label: "Restaurant",    icon: UtensilsCrossed, color: "#f59e0b" },
  { id: "clothing",     label: "Clothing",      icon: Shirt,           color: "#8b5cf6" },
  { id: "electronics",  label: "Electronics",   icon: Smartphone,      color: "#06b6d4" },
  { id: "wholesale",    label: "Wholesale",     icon: Package,         color: "#f97316" },
  { id: "stationery",   label: "Stationery",    icon: BookOpen,        color: "#ec4899" },
  { id: "jewellery",    label: "Jewellery",     icon: Gem,             color: "#eab308" },
  { id: "hardware",     label: "Hardware",      icon: Wrench,          color: "#64748b" },
  { id: "kirana",       label: "Kirana Store",  icon: ShoppingBag,     color: "#84cc16" },
  { id: "agriculture",  label: "Agriculture",   icon: Wheat,           color: "#a16207" },
  { id: "other",        label: "Other",         icon: LayoutGrid,      color: "#475569" },
];

const indianStates = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh",
  "Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka",
  "Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram",
  "Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana",
  "Tripura","Uttar Pradesh","Uttarakhand","West Bengal",
  "Andaman and Nicobar Islands","Chandigarh","Dadra and Nagar Haveli",
  "Daman and Diu","Delhi","Jammu and Kashmir","Ladakh","Lakshadweep","Puducherry"
];

const isValidName    = (val) => /^[a-zA-Z\s]{2,}$/.test(val.trim());
const isValidEmail   = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
const isValidPhone   = (val) => /^[6-9]\d{9}$/.test(val.replace(/\s+/g, ""));
const isValidCity    = (val) => val.trim().length >= 2;
const isValidPincode = (val) => /^\d{6}$/.test(val.trim());

const getPasswordStrength = (pwd) => {
  if (!pwd) return { label: "", bars: 0, color: "", score: 0 };
  const checks = [/[A-Z]/.test(pwd), /[a-z]/.test(pwd), /[!@#$%^&*(),.?":{}|<>]/.test(pwd), /[0-9]/.test(pwd), pwd.length >= 8];
  const score = checks.filter(Boolean).length;
  if (score <= 1) return { label: "Very Weak",  bars: 1, color: "#ef4444", score };
  if (score === 2) return { label: "Weak",       bars: 2, color: "#f97316", score };
  if (score === 3) return { label: "Fair",       bars: 3, color: "#f59e0b", score };
  if (score === 4) return { label: "Strong",     bars: 4, color: "#3b82f6", score };
  return             { label: "Very Strong", bars: 5, color: "#10b981", score };
};

const getPasswordHints = (pwd) => [
  { label: "Min 8 characters",           ok: pwd.length >= 8 },
  { label: "Uppercase letter (A-Z)",      ok: /[A-Z]/.test(pwd) },
  { label: "Lowercase letter (a-z)",      ok: /[a-z]/.test(pwd) },
  { label: "Number (0-9)",                ok: /[0-9]/.test(pwd) },
  { label: "Special character (!@#$...)", ok: /[!@#$%^&*(),.?":{}|<>]/.test(pwd) },
];

// Theme-aware style helpers
const getInputStyle = (theme, hasError) => ({
  background: theme.inputBg,
  border: `1px solid ${hasError ? "rgba(239,68,68,0.5)" : theme.inputBorder}`,
  color: theme.inputText,
});
const getSelectStyle = (theme) => ({
  background: theme.selectBg,
  border: `1px solid ${theme.inputBorder}`,
  color: theme.inputText,
  appearance: "none",
});

// Creates a fresh empty branch
const newBranch = () => ({ name: "", city: "", state: "", pincode: "" });

// Real store photo (Unsplash — free to use, no attribution required)
const STORE_PHOTO_URL =
  "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?fm=jpg&q=70&w=1200&auto=format&fit=crop";

// 🔑 India Post API — pincode type pண்ணின உடனே city/state auto-fill.
const lookupPincode = async (pincode) => {
  if (!/^\d{6}$/.test(pincode)) return null;
  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
    const data = await res.json();
    if (data[0]?.Status === "Success" && data[0]?.PostOffice?.length > 0) {
      const office = data[0].PostOffice[0];
      return { city: office.District, state: office.State };
    }
  } catch (e) {
    console.warn("Pincode lookup failed:", e);
  }
  return null;
};

// ── Illustration panel — real store photo + floating stat cards, matches LandingPage ──
function StoreShowcasePanel({ t, isDark }) {
  return (
    <div className="hidden lg:flex flex-1 flex-col justify-center" style={{ maxWidth: 460 }}>
      {/* Photo card */}
      <div style={{
        position: "relative",
        borderRadius: 28,
        overflow: "hidden",
        border: `1px solid ${t.cardBorder}`,
        boxShadow: t.cardShadow,
        aspectRatio: "4 / 5",
      }}>
        <img
          src={STORE_PHOTO_URL}
          alt="Store shelves"
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
        {/* gentle dim overlay — only at bottom, keeps rest bright */}
        <div style={{
          position: "absolute", inset: 0,
          background: isDark
            ? "linear-gradient(to top, rgba(10,8,6,0.55) 0%, rgba(10,8,6,0.05) 45%, rgba(10,8,6,0.15) 100%)"
            : "linear-gradient(to top, rgba(30,20,10,0.28) 0%, rgba(30,20,10,0.0) 45%, rgba(30,20,10,0.05) 100%)",
        }} />

        {/* top-right badge */}
        <div style={{
          position: "absolute", top: 16, right: 16,
          display: "flex", alignItems: "center", gap: 6,
          background: "rgba(255,255,255,0.92)", borderRadius: 999,
          padding: "6px 12px", boxShadow: "0 6px 18px rgba(0,0,0,0.15)",
        }}>
          <Boxes size={13} style={{ color: t.accent }} />
          <span style={{ fontSize: 11, fontWeight: 700, color: "#2c2420" }}>Auto-synced stock</span>
        </div>

        {/* bottom-left floating stat card, echoes LandingPage showcase */}
        <div style={{
          position: "absolute", bottom: 16, left: 16, right: 16,
          background: "rgba(255,255,255,0.95)", borderRadius: 16,
          padding: "12px 14px", display: "flex", alignItems: "center", gap: 10,
          boxShadow: "0 10px 25px rgba(0,0,0,0.18)",
        }}>
          <div style={{
            width: 34, height: 34, borderRadius: 10, background: "#10b98122",
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>
            <TrendingUp size={16} style={{ color: "#10b981" }} />
          </div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 800, color: "#2c2420" }}>₹9,35,925</p>
            <p style={{ fontSize: 10, color: "#8a7866" }}>Stock value tracked in real time</p>
          </div>
        </div>
      </div>

      {/* Headline + features below the photo */}
      <div style={{ marginTop: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: t.textPrimary, marginBottom: 6, lineHeight: 1.35 }}>
          Every shelf, counted.<br />Every sale, understood.
        </h1>
        <p style={{ fontSize: 12.5, color: t.textSecondary, marginBottom: 16, lineHeight: 1.5 }}>
          SmartStock turns your back room into a business you can see clearly.
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            { icon: Sparkles, text: "AI demand forecasting with Gemini" },
            { icon: Languages, text: "Voice assistant in 6 Indian languages" },
            { icon: Boxes, text: "Multi-branch stock, one login" },
          ].map((f, i) => {
            const FIcon = f.icon;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{
                  width: 26, height: 26, borderRadius: 8, background: `${t.accent}18`,
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                }}>
                  <FIcon size={13} style={{ color: t.accent }} />
                </div>
                <p style={{ fontSize: 12.5, color: t.textSecondary }}>{f.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function Register() {
  const navigate = useNavigate();
  const [step, setStep]                 = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm]   = useState(false);
  const [error, setError]               = useState("");
  const [loading, setLoading]           = useState(false);
  const [activeField, setActiveField]   = useState(null);
  const [isDark, setIsDark]             = useState(() => {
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

  // Step 1
  const [fullName, setFullName] = useState("");
  const [email, setEmail]       = useState("");
  const [phone, setPhone]       = useState("");
  const [city, setCity]         = useState("");
  const [state, setState]       = useState("");
  const [pincode, setPincode]   = useState("");
  const [country]               = useState("India");

  // Step 2
  const [password, setPassword]             = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Step 3 — multi-business
  const [companyName, setCompanyName]   = useState("");
  // businesses = [{ typeId, branches: [{ name, city, state, pincode }] }]
  const [businesses, setBusinesses]     = useState([]);
  const [expandedBiz, setExpandedBiz]   = useState(null); // typeId of currently expanded

  const strength = getPasswordStrength(password);
  const hints    = getPasswordHints(password);

  // ── Business helpers ────────────────────────────────────────────
  const toggleBusiness = (typeId) => {
    const exists = businesses.find(b => b.typeId === typeId);
    if (exists) {
      // deselect — remove
      setBusinesses(prev => prev.filter(b => b.typeId !== typeId));
      if (expandedBiz === typeId) setExpandedBiz(null);
    } else {
      // select — add with 1 empty branch, auto-expand
      setBusinesses(prev => [...prev, { typeId, branches: [newBranch()] }]);
      setExpandedBiz(typeId);
    }
  };

  const updateBranch = (typeId, branchIdx, field, value) => {
    setBusinesses(prev => prev.map(b => {
      if (b.typeId !== typeId) return b;
      const branches = b.branches.map((br, i) => i === branchIdx ? { ...br, [field]: value } : br);
      return { ...b, branches };
    }));
  };

  const addBranch = (typeId) => {
    setBusinesses(prev => prev.map(b =>
      b.typeId === typeId ? { ...b, branches: [...b.branches, newBranch()] } : b
    ));
  };

  const removeBranch = (typeId, branchIdx) => {
    setBusinesses(prev => prev.map(b => {
      if (b.typeId !== typeId) return b;
      const branches = b.branches.filter((_, i) => i !== branchIdx);
      return { ...b, branches: branches.length ? branches : [newBranch()] };
    }));
  };

  // 🔑 Step 1 personal address pincode auto-fill
  const handlePersonalPincodeChange = async (val) => {
    const cleaned = val.replace(/[^0-9]/g, "").slice(0, 6);
    setPincode(cleaned);
    if (cleaned.length === 6) {
      const loc = await lookupPincode(cleaned);
      if (loc) {
        setCity(loc.city);
        setState(loc.state);
      }
    }
  };

  // 🔑 Step 3 branch pincode auto-fill
  const handleBranchPincodeChange = async (typeId, branchIdx, val) => {
    const cleaned = val.replace(/[^0-9]/g, "").slice(0, 6);
    updateBranch(typeId, branchIdx, "pincode", cleaned);
    if (cleaned.length === 6) {
      const loc = await lookupPincode(cleaned);
      if (loc) {
        setBusinesses(prev => prev.map(b => {
          if (b.typeId !== typeId) return b;
          const branches = b.branches.map((br, i) =>
            i === branchIdx ? { ...br, city: loc.city, state: loc.state } : br
          );
          return { ...b, branches };
        }));
      }
    }
  };

  // ── Validation ──────────────────────────────────────────────────
  const validateStep1 = () => {
    if (!fullName.trim())         return "Please enter your full name!";
    if (!isValidName(fullName))   return "Name should contain only letters!";
    // 🔑 email ippo OPTIONAL — kudutha mattum valid ah irukkanum, illa na skip
    if (email.trim() && !isValidEmail(email)) return "Enter a valid email (ex: name@gmail.com)!";
    if (!phone.trim())            return "Please enter phone number!";
    if (!isValidPhone(phone))     return "Enter a valid 10-digit Indian mobile number!";
    if (!isValidCity(city))       return "Please enter your city!";
    if (!state)                   return "Please select your state!";
    if (!isValidPincode(pincode)) return "Enter a valid 6-digit pincode!";
    return null;
  };

  const validateStep2 = () => {
    if (!password)                                  return "Please enter a password!";
    if (password.length < 8)                        return "Password must be at least 8 characters!";
    if (!/[A-Z]/.test(password))                   return "Password needs at least one uppercase letter!";
    if (!/[a-z]/.test(password))                   return "Password needs at least one lowercase letter!";
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) return "Password needs at least one special character!";
    if (password !== confirmPassword)               return "Passwords do not match!";
    return null;
  };

  const validateStep3 = () => {
    if (!companyName.trim()) return "Please enter company / group name!";
    if (businesses.length === 0) return "Please select at least one business type!";
    for (const biz of businesses) {
      const type = businessTypes.find(t => t.id === biz.typeId);
      for (let i = 0; i < biz.branches.length; i++) {
        const br = biz.branches[i];
        if (!br.name.trim())          return `${type.label} — Branch ${i+1}: Enter branch name!`;
        if (!isValidCity(br.city))    return `${type.label} — Branch ${i+1}: Enter city!`;
        if (!br.state)                return `${type.label} — Branch ${i+1}: Select state!`;
        if (!isValidPincode(br.pincode)) return `${type.label} — Branch ${i+1}: Enter valid 6-digit pincode!`;
      }
    }
    return null;
  };

  const handleNext = () => {
    setError("");
    const err = step === 1 ? validateStep1() : step === 2 ? validateStep2() : step === 3 ? validateStep3() : null;
    if (err) { setError(err); return; }
    setStep(step + 1);
  };

  // 🔑 OTP page-ku pogaathu — register aana udane login page-ku pogum.
  const handleRegister = async () => {
    try {
      setLoading(true);
      const payload = {
        fullName,
        email: email.trim() || null, // optional — empty na null anuppurom
        phone,
        city, state, pincode, country,
        password, companyName,
        // store as JSON string in backend
        businessesJson: JSON.stringify(businesses),
        // legacy fields — use first business for backwards compat
        businessType: businesses[0]?.typeId || "",
        numberOfStores: String(businesses.reduce((sum, b) => sum + b.branches.length, 0)),
      };
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        alert("✅ Registration successful! Please login with your phone number.");
        navigate("/login");
      } else {
        const msg = await response.text();
        alert(msg || "Registration Failed");
      }
    } catch (err) {
      console.error(err);
      alert("Registration Failed");
    } finally {
      setLoading(false);
    }
  };

  const steps = ["Personal", "Security", "Business", "Confirm"];
  const inputCls  = "w-full pl-11 pr-4 py-3 rounded-xl text-sm outline-none";
  const selectCls = "w-full pl-11 pr-4 py-3 rounded-xl text-sm outline-none cursor-pointer";

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 relative"
      style={{ background: t.pageBg, transition: "background 0.3s ease", overflow: "hidden" }}>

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

      <div className="w-full max-w-6xl flex flex-col lg:flex-row items-center justify-center gap-12"
        style={{ position: "relative", zIndex: 1 }}>

        {/* Left — real store photo showcase */}
        <StoreShowcasePanel t={t} isDark={isDark} />

        {/* Right — the form */}
        <div className="w-full max-w-lg">

          {/* Logo */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="p-2.5 rounded-2xl" style={{ background: t.accentGradient }}>
              <BarChart3 size={22} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-lg" style={{ color: t.textPrimary }}>SmartStock</p>
              <p className="text-xs" style={{ color: t.textSecondary }}>Inventory Management System</p>
            </div>
          </div>

          {/* Step indicators */}
          <div className="flex items-center justify-center mb-8">
            {steps.map((s, i) => (
              <div key={i} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{
                      background: i+1 < step ? "linear-gradient(135deg,#10b981,#059669)" : i+1 === step ? t.accentGradient : t.accentSoft,
                      color: i+1 <= step ? "white" : t.textMuted,
                    }}>
                    {i+1 < step ? <Check size={14} /> : i+1}
                  </div>
                  <p className="text-xs mt-1.5 font-medium"
                    style={{ color: i+1 === step ? t.accent : i+1 < step ? "#6ee7b7" : t.textMuted }}>{s}</p>
                </div>
                {i < steps.length-1 && (
                  <div className="w-14 h-px mb-5 mx-1"
                    style={{ background: i+1 < step ? "#10b981" : t.cardBorder }} />
                )}
              </div>
            ))}
          </div>

          {/* Card */}
          <div className="rounded-3xl p-7"
            style={{ background: t.cardBg, border: `1px solid ${t.cardBorder}`, backdropFilter: "blur(20px)", boxShadow: t.cardShadow }}>

            {/* ══ STEP 1 ══ */}
            {step === 1 && (
              <>
                <div className="mb-5">
                  <h2 className="text-xl font-bold" style={{ color: t.textPrimary }}>Personal Information</h2>
                  <p className="text-sm mt-1" style={{ color: t.textSecondary }}>Let's start with your basic details</p>
                </div>
                {/* Full Name */}
                <div className="mb-3">
                  <label className="text-xs font-semibold mb-1.5 block uppercase tracking-wider" style={{ color: t.textSecondary }}>Full Name</label>
                  <div className="relative">
                    <User size={14} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: t.iconMuted }} />
                    <input type="text" placeholder="Ex: Raja Kumar" value={fullName}
                      onChange={e => setFullName(e.target.value.replace(/[^a-zA-Z\s]/g,""))}
                      onFocus={() => setActiveField("fullName")}
                      autoComplete="off" className={inputCls} style={getInputStyle(t, fullName && !isValidName(fullName))} />
                  </div>
                </div>
                {/* Email — 🔑 now OPTIONAL */}
                <div className="mb-3">
                  <label className="text-xs font-semibold mb-1.5 block uppercase tracking-wider" style={{ color: t.textSecondary }}>
                    Email Address <span style={{ color: t.textMuted, textTransform:"none", fontWeight: 400}}>(Optional)</span>
                  </label>
                  <div className="relative">
                    <Mail size={14} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: t.iconMuted }} />
                    <input type="email" placeholder="raja@company.com (optional)" value={email}
                      onChange={e => setEmail(e.target.value)}
                      onFocus={() => setActiveField("email")}
                      autoComplete="off" className={inputCls}
                      style={getInputStyle(t, email && !isValidEmail(email))} />
                  </div>
                </div>
                {/* Phone */}
                <div className="mb-3">
                  <label className="text-xs font-semibold mb-1.5 block uppercase tracking-wider" style={{ color: t.textSecondary }}>Phone Number</label>
                  <div className="relative">
                    <Smartphone size={14} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: t.iconMuted }} />
                    <input type="tel" placeholder="9876543210" value={phone}
                      onChange={e => setPhone(e.target.value.replace(/[^0-9]/g,"").slice(0,10))}
                      onFocus={() => setActiveField("phone")}
                      autoComplete="off" className={inputCls} style={getInputStyle(t, phone && !isValidPhone(phone))} />
                  </div>
                </div>
                {/* Pincode முதலில், appuram அது city/state auto-fill pண்ணும் */}
                <div className="mb-3">
                  <label className="text-xs font-semibold mb-1.5 block uppercase tracking-wider" style={{ color: t.textSecondary }}>Pincode</label>
                  <div className="relative">
                    <MapPin size={14} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: t.iconMuted }} />
                    <input type="text" placeholder="636701" value={pincode}
                      onChange={e => handlePersonalPincodeChange(e.target.value)}
                      onFocus={() => setActiveField("pincode")}
                      autoComplete="off" className={inputCls} style={getInputStyle(t, pincode && !isValidPincode(pincode))} />
                  </div>
                  <p className="text-xs mt-1" style={{ color: t.textMuted }}>6 இலக்க pincode கொடுத்தா, City/State தானாக நிரம்பும்</p>
                </div>
                {/* City */}
                <div className="mb-3">
                  <label className="text-xs font-semibold mb-1.5 block uppercase tracking-wider" style={{ color: t.textSecondary }}>City</label>
                  <div className="relative">
                    <MapPin size={14} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: t.iconMuted }} />
                    <input type="text" placeholder="Ex: Chennai, Coimbatore, Hosur" value={city}
                      onChange={e => setCity(e.target.value)}
                      onFocus={() => setActiveField("city")}
                      autoComplete="off" className={inputCls}
                      style={getInputStyle(t, city && !isValidCity(city))} />
                  </div>
                </div>
                {/* State + Country */}
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="text-xs font-semibold mb-1.5 block uppercase tracking-wider" style={{ color: t.textSecondary }}>State</label>
                    <div className="relative">
                      <MapPin size={14} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: t.iconMuted }} />
                      <select value={state} onChange={e => setState(e.target.value)}
                        onFocus={() => setActiveField("state")}
                        className={selectCls} style={getSelectStyle(t)}>
                        <option value="" disabled style={{background: t.selectBg}}>Select your state</option>
                        {indianStates.map(s => <option key={s} value={s} style={{background: t.selectBg}}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="flex-1">
                    <label className="text-xs font-semibold mb-1.5 block uppercase tracking-wider" style={{ color: t.textSecondary }}>Country</label>
                    <div className="relative">
                      <MapPin size={14} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: t.iconMuted }} />
                      <input type="text" value={country} readOnly className={inputCls}
                        style={{...getInputStyle(t, false), opacity:0.6, cursor:"not-allowed"}} />
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ══ STEP 2 ══ */}
            {step === 2 && (
              <>
                <div className="mb-5">
                  <h2 className="text-xl font-bold" style={{ color: t.textPrimary }}>Secure Your Account</h2>
                  <p className="text-sm mt-1" style={{ color: t.textSecondary }}>Create a strong password</p>
                </div>
                <div className="mb-3">
                  <label className="text-xs font-semibold mb-1.5 block uppercase tracking-wider" style={{ color: t.textSecondary }}>Password</label>
                  <div className="relative">
                    <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: t.iconMuted }} />
                    <input type={showPassword?"text":"password"} placeholder="Min 8 chars, 1 upper, 1 lower, 1 special"
                      value={password} onChange={e => setPassword(e.target.value)}
                      autoComplete="new-password" className="w-full pl-11 pr-12 py-3 rounded-xl text-sm outline-none"
                      style={getInputStyle(t, false)} />
                    <button onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2" style={{ color: t.iconMuted }}>
                      {showPassword ? <EyeOff size={14}/> : <Eye size={14}/>}
                    </button>
                  </div>
                </div>
                {password && (
                  <div className="mb-4">
                    <div className="flex gap-1.5 mb-1">
                      {[1,2,3,4,5].map(i => (
                        <div key={i} className="flex-1 h-1.5 rounded-full transition-all"
                          style={{background: i<=strength.bars ? strength.color : t.accentSoft}} />
                      ))}
                    </div>
                    <p className="text-xs font-semibold mb-2" style={{color:strength.color}}>{strength.label} Password</p>
                    <div className="grid grid-cols-1 gap-1">
                      {hints.map((h,i) => (
                        <div key={i} className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full" style={{background: h.ok?"#10b981":t.textMuted}} />
                          <p className="text-xs" style={{color: h.ok?"#6ee7b7":t.textMuted}}>{h.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="mb-4">
                  <label className="text-xs font-semibold mb-1.5 block uppercase tracking-wider" style={{ color: t.textSecondary }}>Confirm Password</label>
                  <div className="relative">
                    <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: t.iconMuted }} />
                    <input type={showConfirm?"text":"password"} placeholder="Re-enter password"
                      value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                      autoComplete="new-password" className="w-full pl-11 pr-12 py-3 rounded-xl text-sm outline-none"
                      style={getInputStyle(t, false)} />
                    <button onClick={() => setShowConfirm(!showConfirm)} className="absolute right-4 top-1/2 -translate-y-1/2" style={{ color: t.iconMuted }}>
                      {showConfirm ? <EyeOff size={14}/> : <Eye size={14}/>}
                    </button>
                  </div>
                  {confirmPassword && (
                    <div className="flex items-center gap-2 mt-1">
                      <div className={`w-2 h-2 rounded-full ${password===confirmPassword?"bg-green-400":"bg-red-400"}`} />
                      <p className="text-xs" style={{color: password===confirmPassword?"#6ee7b7":"#e87c63"}}>
                        {password===confirmPassword ? "Passwords match ✓" : "Passwords do not match"}
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* ══ STEP 3 — Multi-Business ══ */}
            {step === 3 && (
              <>
                <div className="mb-5">
                  <h2 className="text-xl font-bold" style={{ color: t.textPrimary }}>Business Setup</h2>
                  <p className="text-sm mt-1" style={{ color: t.textSecondary }}>Select your business types and add branch details</p>
                </div>

                {/* Company / Group Name */}
                <div className="mb-5">
                  <label className="text-xs font-semibold mb-1.5 block uppercase tracking-wider" style={{ color: t.textSecondary }}>Company / Group Name</label>
                  <div className="relative">
                    <Building2 size={14} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: t.iconMuted }} />
                    <input type="text" placeholder="Ex: Shri Enterprises, Mohan Group"
                      value={companyName} onChange={e => setCompanyName(e.target.value)}
                      onFocus={() => setActiveField("companyName")}
                      autoComplete="off" className={inputCls} style={getInputStyle(t, false)} />
                  </div>
                </div>

                {/* Business type multi-select */}
                <div className="mb-4">
                  <label className="text-xs font-semibold mb-2 block uppercase tracking-wider" style={{ color: t.textSecondary }}>
                    Select Business Types <span style={{ color: t.accent }}>(multiple allowed)</span>
                  </label>
                  <div className="grid grid-cols-4 gap-2 mb-4">
                    {businessTypes.map(type => {
                      const Icon = type.icon;
                      const selected = businesses.some(b => b.typeId === type.id);
                      return (
                        <button key={type.id} onClick={() => toggleBusiness(type.id)}
                          className="p-2.5 rounded-xl text-center transition-all relative"
                          style={{
                            background: selected ? `${type.color}22` : t.accentSoft,
                            border: selected ? `1.5px solid ${type.color}` : `1.5px solid ${t.cardBorder}`,
                          }}>
                          {selected && (
                            <div className="absolute top-1 right-1 w-4 h-4 rounded-full flex items-center justify-center"
                              style={{background: type.color}}>
                              <Check size={9} className="text-white" />
                            </div>
                          )}
                          <div className="flex items-center justify-center mb-1" style={{color: selected ? type.color : t.iconMuted}}>
                            <Icon size={17} />
                          </div>
                          <p className="text-xs font-medium leading-tight" style={{color: selected ? t.textPrimary : t.textSecondary}}>
                            {type.label}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Branch details for each selected business */}
                  {businesses.length > 0 && (
                    <div className="space-y-3">
                      {businesses.map(biz => {
                        const type  = businessTypes.find(t => t.id === biz.typeId);
                        const Icon  = type.icon;
                        const isExp = expandedBiz === biz.typeId;
                        return (
                          <div key={biz.typeId} className="rounded-xl overflow-hidden"
                            style={{border:`1px solid ${type.color}44`, background: t.accentSoft}}>
                            {/* Business header — click to expand/collapse */}
                            <button onClick={() => setExpandedBiz(isExp ? null : biz.typeId)}
                              className="w-full flex items-center justify-between px-4 py-3"
                              style={{background:`${type.color}15`}}>
                              <div className="flex items-center gap-2">
                                <Icon size={15} style={{color: type.color}} />
                                <span className="text-sm font-semibold" style={{ color: t.textPrimary }}>{type.label}</span>
                                <span className="text-xs px-2 py-0.5 rounded-full"
                                  style={{background:`${type.color}33`, color: type.color}}>
                                  {biz.branches.length} {biz.branches.length === 1 ? "Branch" : "Branches"}
                                </span>
                              </div>
                              <ChevronRight size={14}
                                style={{transform: isExp ? "rotate(90deg)" : "rotate(0deg)", transition:"transform 0.2s", color: t.textMuted}} />
                            </button>

                            {/* Branches */}
                            {isExp && (
                              <div className="px-4 py-3 space-y-4">
                                {biz.branches.map((branch, idx) => (
                                  <div key={idx} className="rounded-lg p-3"
                                    style={{background: t.cardBg, border: `1px solid ${t.cardBorder}`}}>
                                    <div className="flex items-center justify-between mb-3">
                                      <span className="text-xs font-semibold" style={{ color: t.textPrimary }}>
                                        Branch {idx + 1}
                                      </span>
                                      {biz.branches.length > 1 && (
                                        <button onClick={() => removeBranch(biz.typeId, idx)}
                                          className="p-1 rounded-lg" style={{color:"#c0392b", background:"rgba(192,57,43,0.1)"}}>
                                          <Trash2 size={12} />
                                        </button>
                                      )}
                                    </div>

                                    {/* Branch Name */}
                                    <div className="mb-2">
                                      <label className="text-xs mb-1 block" style={{color: t.textSecondary}}>Branch / Store Name</label>
                                      <div className="relative">
                                        <Store size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{color: t.iconMuted}} />
                                        <input type="text"
                                          placeholder={`Ex: ${companyName || "Shri"} ${type.label} - ${idx+1}`}
                                          value={branch.name}
                                          onChange={e => updateBranch(biz.typeId, idx, "name", e.target.value)}
                                          onFocus={() => setActiveField("branchName")}
                                          className="w-full pl-9 pr-3 py-2 rounded-lg text-xs outline-none"
                                          style={getInputStyle(t, !branch.name && false)} />
                                      </div>
                                    </div>

                                    {/* Pincode முதலில், city/state auto-fill ku */}
                                    <div className="mb-2">
                                      <label className="text-xs mb-1 block" style={{color: t.textSecondary}}>Pincode</label>
                                      <div className="relative">
                                        <MapPin size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{color: t.iconMuted}} />
                                        <input type="text" placeholder="600001"
                                          value={branch.pincode}
                                          onChange={e => handleBranchPincodeChange(biz.typeId, idx, e.target.value)}
                                          onFocus={() => setActiveField("pincode")}
                                          className="w-full pl-9 pr-3 py-2 rounded-lg text-xs outline-none"
                                          style={getInputStyle(t, false)} />
                                      </div>
                                      <p className="text-xs mt-1" style={{color: t.textMuted}}>Pincode கொடுத்தா City/State தானாக நிரம்பும்</p>
                                    </div>

                                    {/* City */}
                                    <div className="mb-2">
                                      <label className="text-xs mb-1 block" style={{color: t.textSecondary}}>City</label>
                                      <div className="relative">
                                        <MapPin size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{color: t.iconMuted}} />
                                        <input type="text" placeholder="Chennai"
                                          value={branch.city}
                                          onChange={e => updateBranch(biz.typeId, idx, "city", e.target.value)}
                                          onFocus={() => setActiveField("city")}
                                          className="w-full pl-9 pr-3 py-2 rounded-lg text-xs outline-none"
                                          style={getInputStyle(t, false)} />
                                      </div>
                                    </div>

                                    {/* State */}
                                    <div>
                                      <label className="text-xs mb-1 block" style={{color: t.textSecondary}}>State</label>
                                      <div className="relative">
                                        <MapPin size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{color: t.iconMuted}} />
                                        <select value={branch.state}
                                          onChange={e => updateBranch(biz.typeId, idx, "state", e.target.value)}
                                          onFocus={() => setActiveField("state")}
                                          className="w-full pl-9 pr-3 py-2 rounded-lg text-xs outline-none cursor-pointer"
                                          style={getSelectStyle(t)}>
                                          <option value="" disabled style={{background: t.selectBg}}>Select state</option>
                                          {indianStates.map(s => <option key={s} value={s} style={{background: t.selectBg}}>{s}</option>)}
                                        </select>
                                      </div>
                                    </div>
                                  </div>
                                ))}

                                {/* Add Branch button */}
                                <button onClick={() => addBranch(biz.typeId)}
                                  className="w-full py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all"
                                  style={{border:`1px dashed ${type.color}66`, color: type.color, background:`${type.color}11`}}>
                                  <Plus size={13} /> Add Another Branch
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {businesses.length === 0 && (
                    <div className="text-center py-4 rounded-xl"
                      style={{border: `1px dashed ${t.dashedBorder}`, color: t.textMuted}}>
                      <p className="text-xs">Select at least one business type above ↑</p>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* ══ STEP 4 — Confirm ══ */}
            {step === 4 && (
              <div className="text-center">
                <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-5"
                  style={{background:"linear-gradient(135deg,#10b981,#059669)", boxShadow:"0 10px 30px rgba(16,185,129,0.3)"}}>
                  <Check size={36} className="text-white" />
                </div>
                <h2 className="text-2xl font-bold mb-1" style={{ color: t.textPrimary }}>All Set!</h2>
                <p className="text-sm mb-5" style={{ color: t.textSecondary }}>Review your details before launching</p>

                <div className="rounded-2xl p-4 text-left space-y-3 mb-5"
                  style={{background: t.accentSoft, border: `1px solid ${t.cardBorder}`}}>
                  {[
                    { icon: User,      label: "Name",     value: fullName },
                    { icon: Mail,      label: "Email",    value: email || "Not provided" },
                    { icon: Smartphone,label: "Phone",    value: phone },
                    { icon: MapPin,    label: "Location", value: `${city}, ${state} - ${pincode}` },
                    { icon: Building2, label: "Company",  value: companyName },
                  ].map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <div key={i} className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{background: t.cardBg}}>
                          <Icon size={13} style={{color: t.accent}} />
                        </div>
                        <div className="flex-1 flex items-center justify-between">
                          <span className="text-xs" style={{ color: t.textSecondary }}>{item.label}</span>
                          <span className="text-sm font-medium" style={{ color: t.textPrimary }}>{item.value}</span>
                        </div>
                      </div>
                    );
                  })}

                  {/* Businesses summary */}
                  <div className="pt-2" style={{borderTop: `1px solid ${t.cardBorder}`}}>
                    <p className="text-xs mb-2" style={{ color: t.textSecondary }}>Businesses & Branches</p>
                    {businesses.map(biz => {
                      const type = businessTypes.find(t2 => t2.id === biz.typeId);
                      const Icon = type.icon;
                      return (
                        <div key={biz.typeId} className="mb-2">
                          <div className="flex items-center gap-2 mb-1">
                            <Icon size={13} style={{color: type.color}} />
                            <span className="text-xs font-semibold" style={{ color: t.textPrimary }}>{type.label}</span>
                            <span className="text-xs px-1.5 py-0.5 rounded-full" style={{background:`${type.color}22`, color: type.color}}>
                              {biz.branches.length} {biz.branches.length===1?"branch":"branches"}
                            </span>
                          </div>
                          {biz.branches.map((br, i) => (
                            <div key={i} className="ml-5 text-xs py-0.5" style={{ color: t.textSecondary }}>
                              • {br.name} — {br.city}, {br.state}
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <button onClick={handleRegister} disabled={loading}
                  className="w-full py-4 rounded-xl font-semibold text-white text-sm"
                  style={{
                    background: loading ? t.accentSoft : t.accentGradient,
                    boxShadow: "0 10px 30px rgba(184,98,46,0.3)"
                  }}>
                  {loading ? "Setting up..." : "🚀 Launch Dashboard"}
                </button>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="mt-4 p-3 rounded-xl"
                style={{background:"rgba(196,90,60,0.08)", border:"1px solid rgba(196,90,60,0.25)"}}>
                <p className="text-sm text-center" style={{color:"#c45a3c"}}>{error}</p>
              </div>
            )}

            {/* Nav buttons */}
            {step < 4 && (
              <div className="flex gap-3 mt-5">
                {step > 1 && (
                  <button onClick={() => { setStep(step-1); setError(""); }}
                    className="flex-1 py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2"
                    style={{background: t.accentSoft, border: `1px solid ${t.cardBorder}`, color: t.textSecondary}}>
                    <ChevronLeft size={16}/> Back
                  </button>
                )}
                <button onClick={handleNext}
                  className="flex-1 py-3.5 rounded-xl font-semibold text-white text-sm flex items-center justify-center gap-2"
                  style={{background: t.accentGradient, boxShadow: "0 8px 25px rgba(184,98,46,0.3)"}}>
                  {step === 3 ? "Review" : "Continue"} <ChevronRight size={16}/>
                </button>
              </div>
            )}
          </div>

          <p className="text-center mt-5 text-sm" style={{ color: t.textMuted }}>
            Already have an account?{" "}
            <button onClick={() => navigate("/login")} className="font-semibold" style={{ color: t.accent }}>Sign In</button>
          </p>
        </div>
      </div>

      <FormGuideChatbot activeField={activeField} />
    </div>
  );
}