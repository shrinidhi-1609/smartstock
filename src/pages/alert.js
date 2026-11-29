import { useState, useEffect } from "react";
import {
  AlertTriangle, CheckCircle,
  Bell, Clock, Package, Box,
  ShoppingCart, TrendingDown, Zap, X, Sun, Moon,
  Sparkles, Loader2
} from "lucide-react";
import { productAPI } from "../services/api";
import { getUserBusinessType, getUserId } from "../utils/businessType";

// ---- Theme tokens (matches Dashboard: copper/cream light, charcoal dark) ----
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
    resolvedBg: "#f1ece3",
    resolvedText: "#b3a494",
    decorIcon: "#99725314",
    decorIcon2: "#9972530f",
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
    resolvedBg: "#2f281f",
    resolvedText: "#786a5d",
    decorIcon: "#d9a87714",
    decorIcon2: "#d9a8770a",
  },
};

// 3D gradient icon tints for the 4 summary cards (brown/copper family)
const TINTS = {
  light: [
    { grad: "linear-gradient(145deg, #dd9c7c, #a1502e)", shadow: "rgba(161,80,46,0.4)" },
    { grad: "linear-gradient(145deg, #dfc47c, #96731a)", shadow: "rgba(150,115,26,0.4)" },
    { grad: "linear-gradient(145deg, #cdbb98, #8a7355)", shadow: "rgba(138,115,85,0.4)" },
    { grad: "linear-gradient(145deg, #dba877, #8a5a2e)", shadow: "rgba(138,90,46,0.4)" },
  ],
  dark: [
    { grad: "linear-gradient(145deg, #e6a480, #b25a34)", shadow: "rgba(0,0,0,0.5)" },
    { grad: "linear-gradient(145deg, #e7cd7e, #a8841f)", shadow: "rgba(0,0,0,0.5)" },
    { grad: "linear-gradient(145deg, #c9b89a, #8a7355)", shadow: "rgba(0,0,0,0.5)" },
    { grad: "linear-gradient(145deg, #e8bc85, #a5702f)", shadow: "rgba(0,0,0,0.5)" },
  ],
};

// AI Reorder Suggestions card tint — one distinct copper/gold gradient, reused per suggestion
const AI_TINT = {
  light: { grad: "linear-gradient(145deg, #e0b076, #a8752f)", shadow: "rgba(168,117,47,0.4)" },
  dark:  { grad: "linear-gradient(145deg, #e9b97e, #b5813a)", shadow: "rgba(0,0,0,0.5)" },
};

// Alert-type accents — brown/copper family, critical ones a touch deeper (rust) to keep severity readable
const ALERT_TYPES = {
  LOW_STOCK:  { light: "#a1502e", dark: "#e6a480", label: "Low Stock" },
  OUT_STOCK:  { light: "#8a3a24", dark: "#e08a4f", label: "Out of Stock" },
  REORDER:    { light: "#8a7355", dark: "#c9b89a", label: "Reorder Needed" },
  DEMAND:     { light: "#6f4a25", dark: "#d3a870", label: "Demand Spike" },
  EXPIRING:   { light: "#96731a", dark: "#e7cd7e", label: "Expiring Soon" },
  EXPIRED:    { light: "#7a2e1c", dark: "#e08a4f", label: "Expired" },
};

export default function Alerts() {
  const [alerts, setAlerts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState("all");
  const [isDark, setIsDark]   = useState(() => {
    try {
      return document.documentElement.getAttribute("data-theme") === "dark";
    } catch {
      return false;
    }
  });

  // 🔑 AI Reorder Suggestions state
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [aiLoading, setAiLoading]         = useState(false);
  const [aiFetched, setAiFetched]         = useState(false);
  const [aiError, setAiError]             = useState("");

  const t = isDark ? THEMES.dark : THEMES.light;
  const tints = isDark ? TINTS.dark : TINTS.light;
  const aiTint = isDark ? AI_TINT.dark : AI_TINT.light;

  const toggleTheme = () => {
    setIsDark(prev => {
      const next = !prev;
      try {
        document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
      } catch {}
      return next;
    });
  };

  const businessType = getUserBusinessType() || "supermarket";

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setLoading(true);

        const ownerId = getUserId();

        // Staff should see the SAME products as their admin/owner — no branch filtering.
        const res = await productAPI.getAll(businessType, ownerId);

        const products = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.data)
          ? res.data.data
          : [];

        const generated = [];

        products
          .filter(p => p.currentStock <= p.reorderLevel)
          .slice(0, 20)
          .forEach((p, i) => {
            generated.push({
              id: i + 1,
              type: p.currentStock === 0 ? "OUT_STOCK" : "LOW_STOCK",
              product: p.productName,
              category: p.category?.categoryName,
              message: p.currentStock === 0
                ? `${p.productName} is completely out of stock!`
                : `Stock critically low — only ${p.currentStock} units (min: ${p.reorderLevel})`,
              stock: p.currentStock,
              min: p.reorderLevel,
              time: `${i + 1}h ago`,
              resolved: false,
              priority: p.currentStock === 0 ? "critical" : "high",
            });
          });

        products
          .filter(p =>
            p.currentStock > p.reorderLevel &&
            p.currentStock <= p.reorderLevel * 2
          )
          .slice(0, 5)
          .forEach((p, i) => {
            generated.push({
              id: 100 + i,
              type: "REORDER",
              product: p.productName,
              category: p.category?.categoryName,
              message: `Stock approaching minimum — consider reordering soon`,
              stock: p.currentStock,
              min: p.reorderLevel,
              time: `${i + 2}h ago`,
              resolved: false,
              priority: "medium",
            });
          });

        products
          .filter(p => p.expiryDate)
          .forEach((p, i) => {
            const today = new Date();
            const expiry = new Date(p.expiryDate);
            const diffDays = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

            if (diffDays < 0) {
              generated.push({
                id: 200 + i,
                type: "EXPIRED",
                product: p.productName,
                category: p.category?.categoryName,
                message: `${p.productName} expired ${Math.abs(diffDays)} day(s) ago!`,
                stock: p.currentStock,
                min: p.reorderLevel,
                time: `${i + 1}h ago`,
                resolved: false,
                priority: "critical",
              });
            } else if (diffDays <= 7) {
              generated.push({
                id: 300 + i,
                type: "EXPIRING",
                product: p.productName,
                category: p.category?.categoryName,
                message: `${p.productName} expires in ${diffDays} day(s)`,
                stock: p.currentStock,
                min: p.reorderLevel,
                time: `${i + 1}h ago`,
                resolved: false,
                priority: diffDays <= 3 ? "critical" : "high",
              });
            }
          });

        setAlerts(generated);
      } catch (err) {
        console.error("Error fetching alerts:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();
  }, [businessType]);

  // 🔑 AI Reorder Suggestions fetch
  const fetchAiSuggestions = async () => {
    setAiLoading(true);
    setAiError("");
    try {
      const ownerId = getUserId();
      const res = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/reorder/suggestions?businessType=${businessType}&ownerId=${ownerId}`
      );
      const data = await res.json();
      if (Array.isArray(data) && data[0]?.error) {
        setAiError(data[0].error);
        setAiSuggestions([]);
      } else {
        setAiSuggestions(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Error fetching AI reorder suggestions:", err);
      setAiError("Could not reach the AI assistant. Please try again.");
      setAiSuggestions([]);
    } finally {
      setAiLoading(false);
      setAiFetched(true);
    }
  };

  const handleResolve = (id) =>
    setAlerts(prev => prev.map(a =>
      a.id === id ? { ...a, resolved: true } : a
    ));

  const handleDismiss = (id) =>
    setAlerts(prev => prev.filter(a => a.id !== id));

  const handleResolveAll = () =>
    setAlerts(prev => prev.map(a => ({ ...a, resolved: true })));

  const filtered = alerts.filter(a =>
    filter === "all" ? true :
    filter === "active" ? !a.resolved :
    a.resolved
  );

  const activeCount   = alerts.filter(a => !a.resolved).length;
  const resolvedCount = alerts.filter(a => a.resolved).length;
  const criticalCount = alerts.filter(a =>
    a.priority === "critical" && !a.resolved
  ).length;

  if (loading) return (
    <div className="flex items-center justify-center h-screen" style={{ background: t.pageBg }}>
      <p style={{ color: t.textSecondary }} className="text-lg">Loading alerts...</p>
    </div>
  );

  const summaryCards = [
    { label: "Active Alerts", value: activeCount, icon: Bell },
    { label: "Critical", value: criticalCount, icon: Zap },
    { label: "Resolved", value: resolvedCount, icon: CheckCircle },
    { label: "Total", value: alerts.length, icon: AlertTriangle },
  ];

  return (
    <div className="p-6" style={{ background: t.pageBg, minHeight: "100vh", width: "100%", position: "relative", overflowX: "hidden", transition: "background 0.3s ease" }}>

      {/* Decorative background icons — matches Sales/Orders/StaffManagement */}
      <Package size={300} strokeWidth={1}
        style={{ position: "absolute", top: -40, right: -20, color: t.decorIcon, transform: "rotate(12deg)", pointerEvents: "none" }} />
      <Box size={220} strokeWidth={1}
        style={{ position: "absolute", bottom: 40, left: -30, color: t.decorIcon2, transform: "rotate(-10deg)", pointerEvents: "none" }} />

      <div className="relative" style={{ zIndex: 1 }}>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: t.textPrimary }}>Alerts</h1>
          <p className="mt-1" style={{ color: t.textSecondary }}>
            Real-time stock warnings & notifications
            <span className="ml-2 text-xs px-2 py-0.5 rounded-full capitalize font-medium"
              style={{ background: t.accentSoft, color: t.accent }}>
              {businessType}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          {activeCount > 0 && (
            <button onClick={handleResolveAll}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl
                text-white text-sm font-semibold"
              style={{
                background: `linear-gradient(135deg, ${t.accent}, ${isDark ? "#c26a2f" : "#8a4820"})`,
                boxShadow: `0 8px 20px ${isDark ? "rgba(0,0,0,0.4)" : "rgba(184,98,46,0.3)"}`
              }}>
              <CheckCircle size={16} /> Resolve All
            </button>
          )}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-3 rounded-full transition-colors"
            style={{ background: t.toggleBg }}
          >
            {isDark
              ? <Sun size={20} style={{ color: t.toggleIcon }} />
              : <Moon size={20} style={{ color: t.toggleIcon }} />}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        {summaryCards.map((s, i) => {
          const Icon = s.icon;
          const tint = tints[i];
          return (
            <div key={i}
              className="rounded-2xl p-5 group transition-transform duration-300 ease-out hover:-translate-y-1"
              style={{
                background: t.cardBg,
                border: `1px solid ${t.border}`,
                boxShadow: t.cardShadow,
              }}>
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-3
                  transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:rotate-[-3deg]"
                style={{
                  background: tint.grad,
                  boxShadow: `0 6px 14px ${tint.shadow}, inset 0 1px 1px rgba(255,255,255,0.35), inset 0 -2px 3px rgba(0,0,0,0.2)`,
                }}>
                <Icon size={18} className="text-white" strokeWidth={2.2} />
              </div>
              <p className="text-2xl font-bold" style={{ color: t.textPrimary }}>{s.value}</p>
              <p className="text-sm mt-1" style={{ color: t.textSecondary }}>{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* 🔑 AI Reorder Suggestions section — matches existing card/3D-badge style */}
      <div className="rounded-2xl p-6 mb-6"
        style={{ background: t.cardBg, border: `1px solid ${t.border}`, boxShadow: t.cardShadow }}>
        <div className="flex items-center justify-between mb-1 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                background: aiTint.grad,
                boxShadow: `0 6px 14px ${aiTint.shadow}, inset 0 1px 1px rgba(255,255,255,0.35), inset 0 -2px 3px rgba(0,0,0,0.2)`,
              }}>
              <Sparkles size={18} className="text-white" strokeWidth={2.2} />
            </div>
            <div>
              <h2 className="font-bold text-lg" style={{ color: t.textPrimary }}>AI Reorder Suggestions</h2>
              <p className="text-sm" style={{ color: t.textSecondary }}>
                Gemini looks at your low-stock items and last 30 days of sales
              </p>
            </div>
          </div>
          <button
            onClick={fetchAiSuggestions}
            disabled={aiLoading}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{
              background: `linear-gradient(135deg, ${t.accent}, ${isDark ? "#c26a2f" : "#8a4820"})`,
              boxShadow: `0 8px 20px ${isDark ? "rgba(0,0,0,0.4)" : "rgba(184,98,46,0.3)"}`,
              opacity: aiLoading ? 0.75 : 1,
            }}>
            {aiLoading
              ? <Loader2 size={16} className="animate-spin" />
              : <Sparkles size={16} />}
            {aiLoading ? "Analyzing..." : "Get Suggestions"}
          </button>
        </div>

        {aiError && (
          <div className="mt-4 p-3 rounded-xl"
            style={{ background: isDark ? "#4a2a1e" : "#f5ded2", border: `1px solid ${isDark ? "#c26a2f" : "#e0b076"}` }}>
            <p className="text-sm" style={{ color: isDark ? "#e79a6a" : "#8a3a24" }}>{aiError}</p>
          </div>
        )}

        {aiFetched && !aiError && aiSuggestions.length === 0 && (
          <p className="text-center py-6 text-sm" style={{ color: t.textMuted }}>
            No low-stock items right now — nothing to reorder!
          </p>
        )}

        {aiSuggestions.length > 0 && (
          <div className="space-y-3 mt-4">
            {aiSuggestions.map((s, i) => (
              <div key={i}
                className="flex items-center gap-4 p-4 rounded-xl"
                style={{ background: t.accentSoft, border: `1px solid ${t.border}` }}>
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{
                    background: aiTint.grad,
                    boxShadow: `0 4px 10px ${aiTint.shadow}, inset 0 1px 1px rgba(255,255,255,0.35)`,
                  }}>
                  <Package size={16} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold" style={{ color: t.textPrimary }}>{s.productName}</p>
                  <p className="text-xs mt-0.5" style={{ color: t.textSecondary }}>{s.reason}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xl font-bold" style={{ color: t.accent }}>{s.recommendedUnits}</p>
                  <p className="text-xs" style={{ color: t.textMuted }}>units to order</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-2 mb-6">
        {[
          { key: "all",      label: `All (${alerts.length})` },
          { key: "active",   label: `Active (${activeCount})` },
          { key: "resolved", label: `Resolved (${resolvedCount})` },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors"
            style={{
              background: filter === f.key ? t.accent : t.cardBg,
              color: filter === f.key ? "#fff" : t.textSecondary,
              border: `1px solid ${filter === f.key ? t.accent : t.border}`,
              boxShadow: t.cardShadow
            }}>
            {f.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-16 rounded-2xl"
            style={{ background: t.cardBg, boxShadow: t.cardShadow, border: `1px solid ${t.border}` }}>
            <Bell size={48} className="mx-auto mb-4" style={{ color: t.textMuted, opacity: 0.5 }} />
            <p className="text-lg font-medium" style={{ color: t.textMuted }}>
              No alerts!
            </p>
            <p className="text-sm mt-1" style={{ color: t.textMuted, opacity: 0.7 }}>
              All stock levels are healthy
            </p>
          </div>
        ) : filtered.map(alert => {
          const cfg = ALERT_TYPES[alert.type] || ALERT_TYPES.LOW_STOCK;
          const alertColor = isDark ? cfg.dark : cfg.light;
          return (
            <div key={alert.id}
              className="rounded-2xl p-5 flex items-center gap-4"
              style={{
                background: t.cardBg,
                boxShadow: t.cardShadow,
                border: alert.resolved
                  ? `1.5px solid ${t.border}`
                  : `1.5px solid ${alertColor}55`,
                opacity: alert.resolved ? 0.65 : 1
              }}>

              <div className="w-12 h-12 rounded-xl flex items-center
                justify-center flex-shrink-0"
                style={{ background: alert.resolved ? t.resolvedBg : t.accentSoft }}>
                <AlertTriangle size={20}
                  style={{ color: alert.resolved ? t.resolvedText : alertColor }} />
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <p className="font-semibold" style={{ color: t.textPrimary }}>
                    {alert.product?.length > 30
                      ? alert.product.substring(0, 30) + "..."
                      : alert.product}
                  </p>
                  <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                    style={{
                      background: alert.resolved ? t.resolvedBg : t.accentSoft,
                      color: alert.resolved ? t.resolvedText : alertColor
                    }}>
                    {cfg.label}
                  </span>
                  {alert.priority === "critical" && !alert.resolved && (
                    <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                      style={{ background: isDark ? "#4a2a1e" : "#f5ded2", color: isDark ? "#e79a6a" : "#8a3a24" }}>
                      CRITICAL
                    </span>
                  )}
                  {alert.resolved && (
                    <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                      style={{ background: t.resolvedBg, color: t.resolvedText }}>
                      ✓ Resolved
                    </span>
                  )}
                </div>
                <p className="text-sm" style={{ color: t.textSecondary }}>{alert.message}</p>
                <div className="flex items-center gap-1 mt-1">
                  <Clock size={11} style={{ color: t.textMuted }} />
                  <p className="text-xs" style={{ color: t.textMuted }}>{alert.time}</p>
                  {alert.category && (
                    <span className="text-xs ml-2" style={{ color: t.textMuted, opacity: 0.7 }}>
                      • {alert.category}
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right mr-2 flex-shrink-0">
                <p className="text-2xl font-bold"
                  style={{ color: alert.resolved ? t.resolvedText : alertColor }}>
                  {alert.stock}
                </p>
                <p className="text-xs" style={{ color: t.textMuted }}>
                  / {alert.min} min
                </p>
              </div>

              <div className="flex gap-2 flex-shrink-0">
                {!alert.resolved && (
                  <button onClick={() => handleResolve(alert.id)}
                    className="flex items-center gap-1.5 px-3 py-2
                      rounded-xl text-sm font-semibold text-white"
                    style={{
                      background: `linear-gradient(135deg, ${t.accent}, ${isDark ? "#c26a2f" : "#8a4820"})`
                    }}>
                    <CheckCircle size={14} /> Resolve
                  </button>
                )}
                <button onClick={() => handleDismiss(alert.id)}
                  className="p-2 rounded-xl"
                  style={{ background: t.resolvedBg }}>
                  <X size={14} style={{ color: t.resolvedText }} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      </div>
    </div>
  );
}