import { useState, useEffect } from "react";
import {
  Star, TrendingUp, TrendingDown, AlertCircle, Minus,
  Sparkles, Loader2, PartyPopper, Tag, Sun, Moon
} from "lucide-react";
import { productAPI } from "../services/api";
import { getUserBusinessType, getUserId } from "../utils/businessType";

// ---- Theme tokens (matches Dashboard/Alerts: copper/cream light, charcoal dark) ----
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
    selectBg: "#fff9f1",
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
    selectBg: "#2a2119",
  },
};

const ACTION_CONFIG = {
  INCREASE:      { icon: TrendingUp,   label: "Promote",       light: "#0f8a72", dark: "#3ddbb3" },
  QUALITY_CHECK: { icon: AlertCircle,  label: "Quality Check",  light: "#a1502e", dark: "#e6a480" },
  DECREASE:      { icon: TrendingDown, label: "Reduce",         light: "#8a3a24", dark: "#e08a4f" },
  MAINTAIN:      { icon: Minus,        label: "Maintain",       light: "#8a7355", dark: "#c9b89a" },
};

const AI_TINT = {
  light: { grad: "linear-gradient(145deg, #e0b076, #a8752f)", shadow: "rgba(168,117,47,0.4)" },
  dark:  { grad: "linear-gradient(145deg, #e9b97e, #b5813a)", shadow: "rgba(0,0,0,0.5)" },
};

function StarRating({ rating }) {
  if (rating == null) return <span className="text-xs italic" style={{ opacity: 0.6 }}>Not rated</span>;
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} size={13}
          fill={i <= Math.round(rating) ? "#e0b076" : "none"}
          color="#e0b076" />
      ))}
      <span className="text-xs ml-1 font-semibold" style={{ color: "#a8752f" }}>{rating.toFixed(1)}</span>
    </div>
  );
}

export default function CategoryInsights() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);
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

  const toggleTheme = () => {
    setIsDark(prev => {
      const next = !prev;
      try { document.documentElement.setAttribute("data-theme", next ? "dark" : "light"); } catch {}
      return next;
    });
  };

  // Load products once, to build the category dropdown (no separate category API needed)
  useEffect(() => {
    productAPI.getAll(businessType, ownerId).then(res => {
      const data = Array.isArray(res.data) ? res.data : Array.isArray(res.data?.data) ? res.data.data : [];
      setProducts(data);
      const uniqueCats = [];
      const seen = new Set();
      data.forEach(p => {
        if (p.category && !seen.has(p.category.categoryId)) {
          seen.add(p.category.categoryId);
          uniqueCats.push(p.category);
        }
      });
      setCategories(uniqueCats);
      if (uniqueCats.length > 0) setSelectedCategory(String(uniqueCats[0].categoryId));
    }).catch(err => console.error(err));
  }, [businessType]);

  const fetchInsights = async (categoryId) => {
    if (!categoryId) return;
    setLoading(true);
    setInsights(null);
    try {
      const res = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/insights/category?businessType=${businessType}&ownerId=${ownerId}&categoryId=${categoryId}`
      );
      const data = await res.json();
      setInsights(data);
    } catch (err) {
      console.error("Error fetching category insights:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCategory) fetchInsights(selectedCategory);
  }, [selectedCategory]);

  const reasonKey = lang === "tamil" ? "reasonTamil" : "reasonEnglish";
  const messageKey = lang === "tamil" ? "messageTamil" : "messageEnglish";

  return (
    <div className="p-6" style={{ background: t.pageBg, minHeight: "100vh", transition: "background 0.3s ease" }}>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: t.textPrimary }}>Category Insights</h1>
          <p className="mt-1" style={{ color: t.textSecondary }}>
            AI-powered rating + sales analysis, festival tips, and clearance suggestions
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

      {/* Category selector */}
      <div className="mb-6">
        <select
          value={selectedCategory}
          onChange={e => setSelectedCategory(e.target.value)}
          className="px-4 py-3 rounded-xl text-sm font-medium outline-none cursor-pointer"
          style={{ background: t.selectBg, border: `1px solid ${t.border}`, color: t.textPrimary }}
        >
          {categories.map(c => (
            <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>
          ))}
        </select>
      </div>

      {loading && (
        <div className="flex items-center gap-2 py-10 justify-center" style={{ color: t.textSecondary }}>
          <Loader2 size={18} className="animate-spin" /> Analyzing category...
        </div>
      )}

      {!loading && insights && (
        <>
          {/* Festival suggestion banner */}
          {insights.festival && (
            <div className="rounded-2xl p-6 mb-6"
              style={{ background: t.cardBg, border: `1px solid ${t.border}`, boxShadow: t.cardShadow }}>
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: aiTint.grad, boxShadow: `0 6px 14px ${aiTint.shadow}, inset 0 1px 1px rgba(255,255,255,0.35)` }}>
                  <PartyPopper size={19} className="text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h2 className="font-bold text-lg" style={{ color: t.textPrimary }}>{insights.festival.festivalName}</h2>
                    <span className="text-xs px-2 py-0.5 rounded-full font-semibold" style={{ background: t.accentSoft, color: t.accent }}>
                      Coming up
                    </span>
                  </div>
                  <p className="text-sm mb-2" style={{ color: t.textSecondary }}>{insights.festival[reasonKey]}</p>
                  {insights.festival.suggestedProducts?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {insights.festival.suggestedProducts.map((p, i) => (
                        <span key={i} className="text-xs px-2.5 py-1 rounded-full font-medium"
                          style={{ background: t.accentSoft, color: t.accent }}>
                          {p}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Clearance suggestions */}
          {insights.clearance?.length > 0 && (
            <div className="rounded-2xl p-6 mb-6"
              style={{ background: t.cardBg, border: `1px solid ${t.border}`, boxShadow: t.cardShadow }}>
              <div className="flex items-center gap-2 mb-4">
                <Tag size={18} style={{ color: t.accent }} />
                <h2 className="font-bold text-lg" style={{ color: t.textPrimary }}>Clearance Suggestions</h2>
                <span className="text-xs px-2 py-0.5 rounded-full font-semibold" style={{ background: "rgba(196,90,60,0.12)", color: "#c4502f" }}>
                  {insights.clearance.length} nearing expiry
                </span>
              </div>
              <div className="space-y-3">
                {insights.clearance.map((c, i) => (
                  <div key={i} className="p-4 rounded-xl" style={{ background: t.accentSoft, border: `1px solid ${t.border}` }}>
                    <div className="flex items-center justify-between mb-1 flex-wrap gap-2">
                      <p className="text-sm font-semibold" style={{ color: t.textPrimary }}>{c.productName}</p>
                      <span className="text-xs font-semibold" style={{ color: "#c4502f" }}>{c.daysLeft} days left</span>
                    </div>
                    <p className="text-sm" style={{ color: t.textSecondary }}>{c[messageKey]}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Product list, sorted by combined rating + sales score */}
          <div className="rounded-2xl p-6" style={{ background: t.cardBg, border: `1px solid ${t.border}`, boxShadow: t.cardShadow }}>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles size={18} style={{ color: t.accent }} />
              <h2 className="font-bold text-lg" style={{ color: t.textPrimary }}>Products — Best to Worst Performing</h2>
            </div>
            <div className="space-y-3">
              {insights.products?.map((p, i) => {
                const cfg = ACTION_CONFIG[p.action] || ACTION_CONFIG.MAINTAIN;
                const Icon = cfg.icon;
                const color = isDark ? cfg.dark : cfg.light;
                return (
                  <div key={p.productId} className="flex items-center gap-4 p-4 rounded-xl"
                    style={{ background: t.pageBg, border: `1px solid ${t.border}` }}>
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0"
                      style={{ background: t.accentSoft, color: t.accent }}>
                      #{i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate" style={{ color: t.textPrimary }}>{p.productName}</p>
                      <div className="flex items-center gap-3 mt-1 flex-wrap">
                        <StarRating rating={p.rating} />
                        <span className="text-xs" style={{ color: t.textMuted }}>· {p.unitsSold30d} sold (30d)</span>
                      </div>
                      <p className="text-xs mt-1.5" style={{ color: t.textSecondary }}>{p[reasonKey]}</p>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full flex-shrink-0"
                      style={{ background: `${color}1a`, color }}>
                      <Icon size={13} />
                      <span className="text-xs font-semibold">{cfg.label}</span>
                    </div>
                  </div>
                );
              })}
              {insights.products?.length === 0 && (
                <p className="text-center py-8 text-sm" style={{ color: t.textMuted }}>No products in this category yet.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}