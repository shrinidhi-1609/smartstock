import { useState, useEffect } from "react";
import {
  PackagePlus, TrendingUp, TrendingDown, AlertTriangle,
  Loader2, Sun, Moon, CalendarClock, Boxes
} from "lucide-react";
import { getUserBusinessType, getUserId } from "../utils/businessType";

// ---- Theme tokens (matches Dashboard/Alerts/Orders/CategoryInsights: copper/cream light, charcoal dark) ----
const THEMES = {
  light: {
    pageBg: "#faf5ee",
    cardBg: "#ffffff",
    cardShadow: "0 4px 20px rgba(90, 62, 40, 0.08)",
    textPrimary: "#2c2420",
    textSecondary: "#8a7866",
    textMuted: "#b3a494",
    border: "#efe3d4",
    accent: "#b8622e",
    accentSoft: "#f3e3d4",
    toggleBg: "#f3e3d4",
    toggleIcon: "#b8622e",
  },
  dark: {
    pageBg: "#2b2319",
    cardBg: "#362c22",
    cardShadow: "0 4px 20px rgba(0, 0, 0, 0.35)",
    textPrimary: "#f2e9df",
    textSecondary: "#a89a8c",
    textMuted: "#786a5d",
    border: "#3a322c",
    accent: "#e08a4f",
    accentSoft: "#3a2c1f",
    toggleBg: "#3a322c",
    toggleIcon: "#e08a4f",
  },
};

// Urgency badge tints — red/amber/green family
const URGENCY_CONFIG = {
  HIGH:   { icon: AlertTriangle, label: "Order Now",  light: "#a1502e", dark: "#e6a480" },
  MEDIUM: { icon: TrendingUp,    label: "Order Soon",  light: "#96731a", dark: "#e7cd7e" },
  LOW:    { icon: TrendingDown,  label: "Monitor",     light: "#0f8a72", dark: "#3ddbb3" },
};

const AI_TINT = {
  light: { grad: "linear-gradient(145deg, #e0b076, #a8752f)", shadow: "rgba(168,117,47,0.4)" },
  dark:  { grad: "linear-gradient(145deg, #e9b97e, #b5813a)", shadow: "rgba(0,0,0,0.5)" },
};

export default function ReorderSuggestions() {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState("english"); // "english" | "tamil"
  const [isDark, setIsDark] = useState(() => {
    try {
      return document.documentElement.getAttribute("data-theme") === "dark";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const el = document.documentElement;
    const observer = new MutationObserver(() => {
      setIsDark(el.getAttribute("data-theme") === "dark");
    });
    observer.observe(el, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  const t = isDark ? THEMES.dark : THEMES.light;
  const aiTint = isDark ? AI_TINT.dark : AI_TINT.light;
  const businessType = getUserBusinessType() || "supermarket";
  const ownerId = getUserId();
  const branchName = localStorage.getItem("activeBranch") || "";

  const toggleTheme = () => {
    setIsDark(prev => {
      const next = !prev;
      try { document.documentElement.setAttribute("data-theme", next ? "dark" : "light"); } catch {}
      return next;
    });
  };

  const fetchSuggestions = async () => {
    if (!ownerId || !branchName) return;
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/reorder/suggestions?businessType=${businessType}&ownerId=${ownerId}&branchName=${encodeURIComponent(branchName)}`
      );
      const data = await res.json();
      setSuggestions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching reorder suggestions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuggestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessType, ownerId, branchName]);

  const reasonKey = lang === "tamil" ? "reasonTamil" : "reasonEnglish";
  const highCount = suggestions.filter(s => s.urgency === "HIGH").length;

  return (
    <div className="p-6" style={{ background: t.pageBg, minHeight: "100vh", transition: "background 0.3s ease" }}>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: t.textPrimary }}>Reorder Suggestions</h1>
          <p className="mt-1" style={{ color: t.textSecondary }}>
            AI-powered stock projections based on sales velocity and seasonality
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex p-1 rounded-full" style={{ background: t.accentSoft }}>
            {["english", "tamil"].map(l => (
              <button key={l} onClick={() => setLang(l)}
                className="px-4 py-1.5 text-xs font-semibold rounded-full transition-all capitalize"
                style={{
                  background: lang === l ? t.cardBg : "transparent",
                  color: lang === l ? t.accent : t.textSecondary,
                  boxShadow: lang === l ? t.cardShadow : "none",
                }}>
                {l === "english" ? "English" : "தமிழ்"}
              </button>
            ))}
          </div>
          <button onClick={toggleTheme} aria-label="Toggle theme"
            className="p-3 rounded-full transition-colors" style={{ background: t.toggleBg }}>
            {isDark ? <Sun size={20} style={{ color: t.toggleIcon }} /> : <Moon size={20} style={{ color: t.toggleIcon }} />}
          </button>
        </div>
      </div>

      {loading && (
        <div className="flex items-center gap-2 py-10 justify-center" style={{ color: t.textSecondary }}>
          <Loader2 size={18} className="animate-spin" /> Calculating reorder needs...
        </div>
      )}

      {!loading && (
        <>
          {/* Summary banner */}
          <div className="rounded-2xl p-6 mb-6"
            style={{ background: t.cardBg, border: `1px solid ${t.border}`, boxShadow: t.cardShadow }}>
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: aiTint.grad, boxShadow: `0 6px 14px ${aiTint.shadow}, inset 0 1px 1px rgba(255,255,255,0.35)` }}>
                <PackagePlus size={19} className="text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h2 className="font-bold text-lg" style={{ color: t.textPrimary }}>
                    {suggestions.length} product{suggestions.length !== 1 ? "s" : ""} need attention
                  </h2>
                  {highCount > 0 && (
                    <span className="text-xs px-2 py-0.5 rounded-full font-semibold" style={{ background: "rgba(196,90,60,0.12)", color: "#c4502f" }}>
                      {highCount} urgent
                    </span>
                  )}
                </div>
                <p className="text-sm" style={{ color: t.textSecondary }}>
                  Based on last 30 days of sales velocity, seasonality trends, and a 7-day supplier lead time.
                </p>
              </div>
            </div>
          </div>

          {/* Suggestions list, sorted by urgency (HIGH first — as returned by backend) */}
          <div className="rounded-2xl p-6" style={{ background: t.cardBg, border: `1px solid ${t.border}`, boxShadow: t.cardShadow }}>
            <div className="flex items-center gap-2 mb-4">
              <Boxes size={18} style={{ color: t.accent }} />
              <h2 className="font-bold text-lg" style={{ color: t.textPrimary }}>Products to Reorder</h2>
            </div>
            <div className="space-y-3">
              {suggestions.map((s) => {
                const cfg = URGENCY_CONFIG[s.urgency] || URGENCY_CONFIG.LOW;
                const Icon = cfg.icon;
                const color = isDark ? cfg.dark : cfg.light;
                return (
                  <div key={s.productId} className="p-4 rounded-xl"
                    style={{ background: t.pageBg, border: `1px solid ${t.border}` }}>
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold" style={{ color: t.textPrimary }}>{s.productName}</p>
                        <div className="flex items-center gap-3 mt-1 flex-wrap">
                          <span className="text-xs" style={{ color: t.textMuted }}>
                            Stock: {s.currentStock}
                          </span>
                          <span className="text-xs" style={{ color: t.textMuted }}>
                            · {s.avgDailySales} units/day
                          </span>
                          <span className="text-xs flex items-center gap-1" style={{ color: t.textMuted }}>
                            <CalendarClock size={11} /> Order by {s.suggestedOrderByDate}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full flex-shrink-0"
                        style={{ background: `${color}1a`, color }}>
                        <Icon size={13} />
                        <span className="text-xs font-semibold">{cfg.label}</span>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 flex items-center justify-between gap-3 flex-wrap"
                      style={{ borderTop: `1px solid ${t.border}` }}>
                      <p className="text-xs flex-1" style={{ color: t.textSecondary }}>{s[reasonKey]}</p>
                      <span className="text-xs px-2.5 py-1 rounded-full font-semibold flex-shrink-0"
                        style={{ background: t.accentSoft, color: t.accent }}>
                        Order {s.suggestedQty} units
                      </span>
                    </div>
                  </div>
                );
              })}
              {suggestions.length === 0 && (
                <p className="text-center py-8 text-sm" style={{ color: t.textMuted }}>
                  All products are well stocked — no reorders needed right now.
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}