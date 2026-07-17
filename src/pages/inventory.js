import { useState, useEffect } from "react";
import {
  Warehouse, AlertTriangle,
  CheckCircle, TrendingDown,
  Search, RefreshCw, Sun, Moon, Package, Box
} from "lucide-react";
import { productAPI } from "../services/api";
import { getUserBusinessType, getUserId } from "../utils/businessType";

// ---- Theme tokens (matches Dashboard/Products/Forecast/Register/Login) ----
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
    inputBg: "#fff",
    inputBorder: "#efe3d4",
    toggleBg: "#f3e3d4",
    toggleIcon: "#b8622e",
    decorIcon: "#99725314",
    decorIcon2: "#9972530f",
    lowBg: "#f6e2da",
    lowText: "#a1502e",
    okBg: "#f7f2e8",
    okText: "#8a7454",
    barTrack: "#f0e6d8",
    barSufficient: "#c9b892",
    filterInactiveBg: "#f3e3d4",
    filterInactiveText: "#8a7866",
    allActiveBg: "linear-gradient(135deg, #cd853f, #a0522d)",
  },
  dark: {
    pageBg: "#2b2319",
    cardBg: "#362c22",
    cardShadow: "0 4px 20px rgba(0, 0, 0, 0.35)",
    textPrimary: "#f2e9df",
    textSecondary: "#a89a8c",
    textMuted: "#8a7c6d",
    border: "#4a3d2f",
    accent: "#e08a4f",
    accentSoft: "#3a2c1f",
    inputBg: "#3a2f24",
    inputBorder: "#4a3d2f",
    toggleBg: "#4a3d2f",
    toggleIcon: "#e08a4f",
    decorIcon: "#d9a87714",
    decorIcon2: "#d9a8770a",
    lowBg: "#4a2e22",
    lowText: "#e6a480",
    okBg: "#3d362b",
    okText: "#e8ddc9",
    barTrack: "#4a3d2f",
    barSufficient: "#b3a082",
    filterInactiveBg: "#3a2f24",
    filterInactiveText: "#a89a8c",
    allActiveBg: "linear-gradient(135deg, #e08a4f, #a0522d)",
  },
};

// 3D gradient tints for the 4 summary cards
const SUMMARY_TINTS_LIGHT = [
  { grad: "linear-gradient(145deg, #dba877, #8a5a2e)", shadow: "rgba(138,90,46,0.4)" },
  { grad: "linear-gradient(145deg, #dd9c7c, #a1502e)", shadow: "rgba(161,80,46,0.4)" },
  { grad: "linear-gradient(145deg, #f2e8d6, #b3a082)", shadow: "rgba(140,120,80,0.35)" },
  { grad: "linear-gradient(145deg, #baa088, #5c4530)", shadow: "rgba(92,69,48,0.4)" },
];
const SUMMARY_TINTS_DARK = [
  { grad: "linear-gradient(145deg, #e8bc85, #a5702f)", shadow: "rgba(0,0,0,0.5)" },
  { grad: "linear-gradient(145deg, #e6a480, #b25a34)", shadow: "rgba(0,0,0,0.5)" },
  { grad: "linear-gradient(145deg, #ece1cb, #ab9878)", shadow: "rgba(0,0,0,0.5)" },
  { grad: "linear-gradient(145deg, #c3aa93, #6d5540)", shadow: "rgba(0,0,0,0.5)" },
];

export default function Inventory() {
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [filter, setFilter]     = useState("All");
  const [activeCard, setActiveCard] = useState(null); // 🔑 clicked card "pops forward"
  const [isDark, setIsDark] = useState(() => {
    try {
      return document.documentElement.getAttribute("data-theme") === "dark";
    } catch {
      return false;
    }
  });
  const t = isDark ? THEMES.dark : THEMES.light;
  const summaryTints = isDark ? SUMMARY_TINTS_DARK : SUMMARY_TINTS_LIGHT;
  const toggleTheme = () => {
    setIsDark(prev => {
      const next = !prev;
      try {
        document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
      } catch {}
      return next;
    });
  };

  // Same shared helper as products.js / dashboard.js / alerts.js
  const businessType = getUserBusinessType() || "supermarket";
  const ownerId = getUserId();

  useEffect(() => {
    fetchInventory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchInventory = () => {
    setLoading(true);
    productAPI.getAll(businessType, ownerId)
      .then(res => {
        const data = res.data || [];
        setAllProducts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  // Backend already scopes by businessType + ownerId; no extra frontend filter needed
  const products = allProducts;

  const filtered = products.filter(p => {
    const matchSearch =
      p.productName?.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.categoryName?.toLowerCase().includes(search.toLowerCase());
    const isLow = p.currentStock <= p.reorderLevel;
    const matchFilter =
      filter === "All" ? true :
      filter === "Low" ? isLow :
      !isLow;
    return matchSearch && matchFilter;
  });

  const lowStock = products.filter(p => p.currentStock <= p.reorderLevel);
  const okStock  = products.filter(p => p.currentStock > p.reorderLevel);
  const totalUnits = products.reduce((a, p) => a + (p.currentStock || 0), 0);

  if (loading) return (
    <div className="flex items-center justify-center h-screen" style={{ background: t.pageBg }}>
      <p className="text-lg" style={{ color: t.textSecondary }}>Loading inventory...</p>
    </div>
  );

  return (
    <div className="p-6 relative" style={{ background: t.pageBg, minHeight: "100vh", overflowX: "hidden", transition: "background 0.3s ease" }}>

      {/* Decorative background icons — matches the rest of the app */}
      <Package size={320} strokeWidth={1}
        style={{ position: "absolute", top: -50, right: -30, color: t.decorIcon, transform: "rotate(12deg)", pointerEvents: "none" }} />
      <Box size={240} strokeWidth={1}
        style={{ position: "absolute", bottom: 60, left: -40, color: t.decorIcon2, transform: "rotate(-10deg)", pointerEvents: "none" }} />

      {/* Header */}
      <div className="flex items-center justify-between mb-8 relative" style={{ zIndex: 1 }}>
        <div>
          <h1 className="text-3xl font-bold" style={{ color: t.textPrimary }}>Inventory</h1>
          <p className="mt-1" style={{ color: t.textSecondary }}>
            Real-time stock level monitoring
            <span className="ml-2 text-xs px-2 py-0.5 rounded-full capitalize"
              style={{ background: t.accentSoft, color: t.accent }}>
              {businessType}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={fetchInventory}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-transform duration-200 hover:-translate-y-0.5"
            style={{ background: t.cardBg, color: t.textSecondary, boxShadow: t.cardShadow, border: `1px solid ${t.border}` }}>
            <RefreshCw size={16} /> Refresh
          </button>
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

      {/* Stats — 3D gradient icon boxes */}
      <div className="grid grid-cols-4 gap-4 mb-6 relative" style={{ zIndex: 1 }}>
        {[
          { label: "Total Products", value: products.length, icon: Warehouse },
          { label: "Low Stock", value: lowStock.length, icon: AlertTriangle },
          { label: "In Stock", value: okStock.length, icon: CheckCircle },
          { label: "Total Units", value: totalUnits.toLocaleString("en-IN"), icon: Warehouse },
        ].map((s, i) => {
          const Icon = s.icon;
          const tint = summaryTints[i];
          return (
            <div key={i} className="rounded-2xl p-5 group transition-transform duration-300 ease-out hover:-translate-y-1"
              style={{ background: t.cardBg, boxShadow: t.cardShadow, border: `1px solid ${t.border}` }}>
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:rotate-[-3deg]"
                style={{
                  background: tint.grad,
                  boxShadow: `0 6px 14px ${tint.shadow}, inset 0 1px 1px rgba(255,255,255,0.35), inset 0 -2px 3px rgba(0,0,0,0.2)`,
                }}>
                <Icon size={20} className="text-white" strokeWidth={2.2} />
              </div>
              <p className="text-2xl font-bold" style={{ color: t.textPrimary }}>{s.value}</p>
              <p className="text-sm mt-1" style={{ color: t.textSecondary }}>{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* Search + Filter */}
      <div className="rounded-2xl p-4 mb-6 flex gap-4 items-center flex-wrap relative"
        style={{ background: t.cardBg, boxShadow: t.cardShadow, border: `1px solid ${t.border}`, zIndex: 1 }}>
        <div className="flex items-center gap-2 flex-1 min-w-48">
          <Search size={16} style={{ color: t.textMuted }} />
          <input
            placeholder="Search products..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 outline-none text-sm bg-transparent"
            style={{ color: t.textPrimary }}
          />
        </div>
        {["All", "Low", "OK"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className="px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
            style={{
              background: filter === f
                ? f === "Low" ? t.lowBg
                : f === "OK" ? t.okBg : t.allActiveBg
                : t.filterInactiveBg,
              color: filter === f
                ? f === "Low" ? t.lowText
                : f === "OK" ? t.okText : "#fff"
                : t.filterInactiveText
            }}>
            {f === "All" ? `All (${products.length})`
             : f === "Low" ? `⚠️ Low (${lowStock.length})`
             : `✅ OK (${okStock.length})`}
          </button>
        ))}
      </div>

      {/* Product Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 relative" style={{ zIndex: 1 }}>
        {filtered.slice(0, 60).map(p => {
          const isLow = p.currentStock <= p.reorderLevel;
          const maxStock = Math.max(p.currentStock, p.reorderLevel * 3, 1);
          const percentage = Math.min(
            Math.round((p.currentStock / maxStock) * 100), 100
          );
          const barColor = percentage < 25 ? t.lowText : percentage < 50 ? "#c99a3f" : t.barSufficient;
          const isActive = activeCard === p.productId;

          return (
            <div key={p.productId}
              onClick={() => setActiveCard(isActive ? null : p.productId)}
              className="rounded-2xl p-5 cursor-pointer select-none"
              style={{
                background: t.cardBg,
                boxShadow: isActive
                  ? `0 22px 40px -12px ${isLow ? "rgba(161,80,46,0.45)" : "rgba(184,98,46,0.4)"}, 0 0 0 3px ${isLow ? t.lowText + "55" : t.accent + "55"}`
                  : isLow
                    ? `0 4px 20px ${t.lowText}22`
                    : t.cardShadow,
                border: isLow ? `1.5px solid ${t.lowText}44` : `1.5px solid transparent`,
                transform: isActive ? "scale(1.035) translateY(-8px)" : "scale(1) translateY(0)",
                transition: "transform 0.28s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.28s ease",
                zIndex: isActive ? 5 : 1,
                position: "relative",
              }}>

              {/* Card Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background: isLow
                        ? "linear-gradient(145deg, #dd9c7c, #a1502e)"
                        : "linear-gradient(145deg, #dba877, #8a5a2e)",
                      boxShadow: `0 4px 10px ${isLow ? "rgba(161,80,46,0.35)" : "rgba(138,90,46,0.35)"}, inset 0 1px 1px rgba(255,255,255,0.35), inset 0 -2px 2px rgba(0,0,0,0.2)`,
                    }}>
                    {isLow
                      ? <TrendingDown size={18} className="text-white" strokeWidth={2.2} />
                      : <Warehouse size={18} className="text-white" strokeWidth={2.2} />}
                  </div>
                  <div>
                    <p className="font-semibold text-sm leading-tight" style={{ color: t.textPrimary }}>
                      {p.productName?.length > 25
                        ? p.productName.substring(0, 25) + "..."
                        : p.productName}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: t.textMuted }}>
                      {p.category?.categoryName || "General"}
                    </p>
                  </div>
                </div>
                <span className="text-xs px-2 py-1 rounded-full font-semibold flex-shrink-0"
                  style={{
                    background: isLow ? t.lowBg : t.okBg,
                    color: isLow ? t.lowText : t.okText
                  }}>
                  {isLow ? "⚠️ LOW" : "✅ OK"}
                </span>
              </div>

              {/* Stock Number */}
              <div className="flex items-end justify-between mb-3">
                <div>
                  <p className="text-3xl font-bold"
                    style={{ color: isLow ? t.lowText : t.textPrimary }}>
                    {p.currentStock}
                  </p>
                  <p className="text-xs" style={{ color: t.textMuted }}>units in stock</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold" style={{ color: t.textSecondary }}>
                    ₹{p.price?.toLocaleString("en-IN")}
                  </p>
                  <p className="text-xs" style={{ color: t.textMuted }}>
                    Min: {p.reorderLevel}
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 rounded-full" style={{ background: t.barTrack }}>
                <div className="h-2 rounded-full transition-all"
                  style={{
                    width: `${percentage}%`,
                    background: barColor
                  }} />
              </div>
              <div className="flex justify-between mt-1.5">
                <p className="text-xs" style={{ color: t.textMuted }}>
                  {percentage}% capacity
                </p>
                <p className="text-xs font-semibold"
                  style={{ color: isLow ? t.lowText : t.okText }}>
                  {isLow ? "Reorder Required" : "Sufficient"}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 relative" style={{ zIndex: 1, color: t.textMuted }}>
          <Warehouse size={48} className="mx-auto mb-3 opacity-20" />
          <p>No products found</p>
        </div>
      )}

      {filtered.length > 60 && (
        <p className="text-center text-sm mt-6 relative" style={{ zIndex: 1, color: t.textMuted }}>
          Showing 60 of {filtered.length} items
        </p>
      )}
    </div>
  );
}