import { useState, useEffect } from "react";
import { Brain, TrendingUp } from "lucide-react";
import { getUserBusinessType, getUserId } from "../utils/businessType";

const THEMES = {
  light: {
    cardBg: "#ffffff",
    cardShadow: "0 4px 20px rgba(90, 62, 40, 0.08)",
    textPrimary: "#2c2420",
    textSecondary: "#8a7866",
    textMuted: "#b3a494",
    border: "#efe3d4",
    accent: "#b8622e",
    accentSoft: "#f3e3d4",
  },
  dark: {
    cardBg: "#362c22",
    cardShadow: "0 4px 20px rgba(0, 0, 0, 0.35)",
    textPrimary: "#f2e9df",
    textSecondary: "#a89a8c",
    textMuted: "#786a5d",
    border: "#3a322c",
    accent: "#e08a4f",
    accentSoft: "#3a2c1f",
  },
};

export default function SeasonalWidget() {
  const [festivalTip, setFestivalTip] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    try {
      return document.documentElement.getAttribute("data-theme") === "dark";
    } catch {
      return false;
    }
  });

  // Stay in sync if theme is toggled elsewhere (e.g. Dashboard header button)
  useEffect(() => {
    const el = document.documentElement;
    const observer = new MutationObserver(() => {
      setIsDark(el.getAttribute("data-theme") === "dark");
    });
    observer.observe(el, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  const t = isDark ? THEMES.dark : THEMES.light;

  const businessType = getUserBusinessType() || "supermarket";
  const ownerId = getUserId();

  const fetchFestival = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/seasonal/festival`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessType, ownerId }),
      });
      const data = await res.json();
      setFestivalTip(data.answer);
    } catch (e) {
      setFestivalTip("Couldn't load prediction right now.");
    }
    setLoading(false);
  };

  return (
    <div className="rounded-2xl p-6"
      style={{ background: t.cardBg, boxShadow: t.cardShadow, border: `1px solid ${t.border}` }}>
      <div className="flex items-center gap-2 mb-4">
        <Brain size={20} style={{ color: t.accent }} />
        <h2 className="font-bold text-lg" style={{ color: t.textPrimary }}>AI Demand Prediction</h2>
        <span
          className="text-xs px-2 py-0.5 rounded-full font-semibold"
          style={{ background: t.accentSoft, color: t.accent }}
        >
          Powered by Gemini AI
        </span>
      </div>

      <button
        onClick={fetchFestival}
        disabled={loading}
        className="text-sm font-semibold px-4 py-2 rounded-xl text-white flex items-center gap-2"
        style={{
          background: "linear-gradient(135deg, #dba877, #8a5a2e)",
          boxShadow: "0 4px 10px rgba(138,90,46,0.35)",
          opacity: loading ? 0.8 : 1,
        }}
      >
        <TrendingUp size={14} />
        {loading ? "Analyzing demand patterns..." : "Predict Festival Demand"}
      </button>

      {festivalTip && (
        <div
          className="mt-3 p-3 rounded-xl text-sm whitespace-pre-line"
          style={{ background: t.accentSoft, color: t.textPrimary, border: `1px solid ${t.border}` }}
        >
          {festivalTip}
        </div>
      )}
    </div>
  );
}