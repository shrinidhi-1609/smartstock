import { useState, useEffect } from "react";
import {
  Package, AlertTriangle, TrendingUp,
  ShoppingCart, IndianRupee, Target,
  ArrowUpRight, ArrowDownRight, Sun, Moon
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { productAPI } from "../services/api";
import { getUserBusinessType, getUserData, getUserId } from "../utils/businessType";
import SeasonalWidget from "../components/SeasonalWidget";

// ---- Theme tokens (matches LandingPage: copper/cream light, charcoal dark) ----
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
    gridLine: "#f0e6d8",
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
    gridLine: "#332c26",
    toggleBg: "#3a322c",
    toggleIcon: "#e08a4f",
  },
};

// 3D gradient icon tints for stat cards (brown/copper family, each card a distinct shade)
const TINTS = {
  light: [
    { grad: "linear-gradient(145deg, #dba877, #8a5a2e)", shadow: "rgba(138,90,46,0.4)" },   // Total Products
    { grad: "linear-gradient(145deg, #dd9c7c, #a1502e)", shadow: "rgba(161,80,46,0.4)" },   // Low Stock
    { grad: "linear-gradient(145deg, #dfc47c, #96731a)", shadow: "rgba(150,115,26,0.4)" },  // Today Sales
    { grad: "linear-gradient(145deg, #cc9f68, #6f4a25)", shadow: "rgba(111,74,37,0.4)" },   // Stock Value
    { grad: "linear-gradient(145deg, #e0b076, #a8752f)", shadow: "rgba(168,117,47,0.4)" },  // Categories
    { grad: "linear-gradient(145deg, #baa088, #5c4530)", shadow: "rgba(92,69,48,0.4)" },    // Forecast Accuracy
  ],
  dark: [
    { grad: "linear-gradient(145deg, #e8bc85, #a5702f)", shadow: "rgba(0,0,0,0.5)" },
    { grad: "linear-gradient(145deg, #e6a480, #b25a34)", shadow: "rgba(0,0,0,0.5)" },
    { grad: "linear-gradient(145deg, #e7cd7e, #a8841f)", shadow: "rgba(0,0,0,0.5)" },
    { grad: "linear-gradient(145deg, #d3a870, #7a5530)", shadow: "rgba(0,0,0,0.5)" },
    { grad: "linear-gradient(145deg, #e9b97e, #b5813a)", shadow: "rgba(0,0,0,0.5)" },
    { grad: "linear-gradient(145deg, #c3aa93, #6d5540)", shadow: "rgba(0,0,0,0.5)" },
  ],
};

const StatCard = ({ icon: Icon, label, value, change, positive, tint, theme }) => (
  <div className="rounded-2xl p-5 relative overflow-hidden group transition-transform duration-300 ease-out hover:-translate-y-1"
    style={{
      background: theme.cardBg,
      border: `1px solid ${theme.border}`,
      boxShadow: theme.cardShadow,
    }}>
    <div className="flex items-start justify-between mb-4">
      <div
        className="p-2.5 rounded-xl transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:rotate-[-3deg]"
        style={{
          background: tint.grad,
          boxShadow: `0 6px 14px ${tint.shadow}, inset 0 1px 1px rgba(255,255,255,0.35), inset 0 -2px 3px rgba(0,0,0,0.2)`,
        }}>
        <Icon size={20} className="text-white" strokeWidth={2.2} />
      </div>
      {change && (
        <div className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full"
          style={{
            background: positive ? "rgba(74,140,90,0.12)" : "rgba(196,90,60,0.12)",
            color: positive ? "#4a8c5a" : "#c45a3c",
          }}>
          {positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {change}
        </div>
      )}
    </div>
    <p className="text-2xl font-bold mb-1" style={{ color: theme.textPrimary }}>{value}</p>
    <p className="text-sm" style={{ color: theme.textSecondary }}>{label}</p>
  </div>
);

export default function Dashboard() {
  const [products, setProducts]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [isDark, setIsDark]           = useState(() => {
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

  const userData = getUserData() || {};
  const businessType = getUserBusinessType() || "supermarket";

  useEffect(() => {
    const ownerId = getUserId();
    productAPI.getAll(businessType, ownerId)
      .then(res => {
        setProducts(res.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const myProducts = products;
  const lowStock    = myProducts.filter(p =>
    p.currentStock <= p.reorderLevel
  );
  const totalValue  = myProducts.reduce((a, p) =>
    a + (p.price || 0) * (p.currentStock || 0), 0
  );
  const totalRevenue = myProducts.reduce((a, p) =>
    a + (p.price || 0) * Math.floor(Math.random() * 30 + 5), 0
  );

  const months = ["Jan","Feb","Mar","Apr","May","Jun"];
  const salesTrendData = months.map((month, i) => ({
    month,
    sales: Math.floor(totalRevenue / 6 * (0.8 + Math.random() * 0.4)),
    orders: Math.floor(myProducts.length * (0.1 + Math.random() * 0.1)),
  }));

  const stockChartData = lowStock.slice(0, 8).map(p => ({
    name: p.productName?.substring(0, 12) + "...",
    current: p.currentStock,
    minimum: p.reorderLevel,
  }));

  if (loading) return (
    <div className="flex items-center justify-center h-screen"
      style={{ background: t.pageBg }}>
      <p style={{ color: t.textSecondary }} className="text-lg">Loading dashboard...</p>
    </div>
  );

  return (
    <div className="p-6" style={{ background: t.pageBg, minHeight: "100vh", transition: "background 0.3s ease" }}>

      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: t.textPrimary }}>Dashboard</h1>
          <p className="mt-1" style={{ color: t.textSecondary }}>
            Welcome back, {userData.fullName?.split(" ")[0] || "User"}! —{" "}
            <span className="font-medium capitalize" style={{ color: t.accent }}>
              {userData.companyName || businessType}
            </span>
          </p>
        </div>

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

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        <StatCard icon={Package}
          label="Total Products"
          value={myProducts.length}
          change="+2" positive={true}
          tint={(isDark ? TINTS.dark : TINTS.light)[0]} theme={t} />
        <StatCard icon={AlertTriangle}
          label="Low Stock"
          value={lowStock.length}
          change={lowStock.length > 0 ? `${lowStock.length} items` : "All OK"}
          positive={lowStock.length === 0}
          tint={(isDark ? TINTS.dark : TINTS.light)[1]} theme={t} />
        <StatCard icon={ShoppingCart}
          label="Today Sales"
          value={`₹${Math.floor(totalRevenue / 180).toLocaleString("en-IN")}`}
          change="+8%" positive={true}
          tint={(isDark ? TINTS.dark : TINTS.light)[2]} theme={t} />
        <StatCard icon={IndianRupee}
          label="Stock Value"
          value={`₹${(totalValue / 100000).toFixed(1)}L`}
          change="+12%" positive={true}
          tint={(isDark ? TINTS.dark : TINTS.light)[3]} theme={t} />
        <StatCard icon={TrendingUp}
          label="Categories"
          value={new Set(myProducts.map(p => p.category?.categoryName)).size}
          tint={(isDark ? TINTS.dark : TINTS.light)[4]} theme={t} />
        <StatCard icon={Target}
          label="Forecast Accuracy"
          value="91.5%"
          change="+3%" positive={true}
          tint={(isDark ? TINTS.dark : TINTS.light)[5]} theme={t} />
      </div>

      <div className="mb-6">
        <SeasonalWidget />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

        <div className="rounded-2xl p-6"
          style={{ background: t.cardBg, boxShadow: t.cardShadow, border: `1px solid ${t.border}` }}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-bold text-lg" style={{ color: t.textPrimary }}>Sales Trend</h2>
              <p className="text-sm" style={{ color: t.textMuted }}>Last 6 months overview</p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full font-medium"
              style={{ background: t.accentSoft, color: t.accent }}>
              Monthly
            </span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={salesTrendData}>
              <defs>
                <linearGradient id="sales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={t.accent} stopOpacity={0.35}/>
                  <stop offset="95%" stopColor={t.accent} stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="orders" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={t.gridLine} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: t.textMuted }} />
              <YAxis tick={{ fontSize: 12, fill: t.textMuted }} />
              <Tooltip contentStyle={{
                borderRadius: "12px", border: `1px solid ${t.border}`,
                background: t.cardBg, color: t.textPrimary,
                boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
              }} />
              <Legend wrapperStyle={{ color: t.textSecondary }} />
              <Area type="monotone" dataKey="sales"
                stroke={t.accent} fill="url(#sales)"
                strokeWidth={2} name="Sales (₹)" />
              <Area type="monotone" dataKey="orders"
                stroke="#10b981" fill="url(#orders)"
                strokeWidth={2} name="Orders" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl p-6"
          style={{ background: t.cardBg, boxShadow: t.cardShadow, border: `1px solid ${t.border}` }}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-bold text-lg" style={{ color: t.textPrimary }}>Low Stock Items</h2>
              <p className="text-sm" style={{ color: t.textMuted }}>Current vs Minimum</p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full font-medium"
              style={{ background: "rgba(239,68,68,0.12)", color: "#ef4444" }}>
              {lowStock.length} Critical
            </span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stockChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={t.gridLine} />
              <XAxis dataKey="name"
                tick={{ fontSize: 9, fill: t.textMuted }}
                angle={-20} textAnchor="end" height={50} />
              <YAxis tick={{ fontSize: 12, fill: t.textMuted }} />
              <Tooltip contentStyle={{
                borderRadius: "12px", border: `1px solid ${t.border}`,
                background: t.cardBg, color: t.textPrimary,
                boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
              }} />
              <Bar dataKey="current" name="Current Stock"
                fill={t.accent} radius={[6,6,0,0]} />
              <Bar dataKey="minimum" name="Min Stock"
                fill={isDark ? "#4a4038" : "#e5dccb"} radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <div className="rounded-2xl p-6"
  style={{ background: t.cardBg, boxShadow: t.cardShadow, border: `1px solid ${t.border}` }}>
  <div className="flex items-center justify-between mb-4">
    <h2 className="font-bold text-lg" style={{ color: t.textPrimary }}>
       Low Stock Alert
    </h2>
    <span className="text-xs px-3 py-1 rounded-full font-semibold"
      style={{ background: t.accentSoft, color: t.accent }}>
      {lowStock.length} Critical
    </span>
  </div>
  <div className="space-y-3">
    {lowStock.length === 0 ? (
      <p className="text-center py-8" style={{ color: t.textMuted }}>
         All products are well stocked!
      </p>
    ) : lowStock.slice(0, 5).map(p => (
      <div key={p.productId}
        className="flex items-center justify-between p-4 rounded-xl"
        style={{
          background: isDark
            ? "rgba(224,138,79,0.10)"
            : "linear-gradient(135deg, #f7ece0, #f0e0cc)",
          border: `1px solid ${t.border}`,
        }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{
              background: "linear-gradient(145deg, #dd9c7c, #a1502e)",
              boxShadow: "0 4px 10px rgba(161,80,46,0.35)",
            }}>
            <Package size={16} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: t.textPrimary }}>
              {p.productName}
            </p>
            <p className="text-xs" style={{ color: t.textMuted }}>
              Min: {p.reorderLevel} units
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold" style={{ color: t.accent }}>
            {p.currentStock}
          </p>
          <p className="text-xs" style={{ color: t.textSecondary }}>units left</p>
        </div>
      </div>
    ))}
  </div>
</div>

        <div className="rounded-2xl p-6"
  style={{ background: t.cardBg, boxShadow: t.cardShadow, border: `1px solid ${t.border}` }}>
  <h2 className="font-bold text-lg mb-4" style={{ color: t.textPrimary }}>
     Top Products by Value
  </h2>
  <div className="space-y-3">
    {myProducts
      .sort((a, b) =>
        (b.price * b.currentStock) - (a.price * a.currentStock)
      )
      .slice(0, 5)
      .map((p, i) => (
        <div key={p.productId}
          className="flex items-center gap-3 p-3 rounded-xl"
          style={{ background: isDark ? "#2d2620" : "#faf5ee", border: `1px solid ${t.border}` }}>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm text-white"
            style={{
              background: "linear-gradient(135deg, #cc9f68, #6f4a25)",
              boxShadow: "0 3px 8px rgba(111,74,37,0.35)",
            }}>
            {i + 1}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate" style={{ color: t.textPrimary }}>
              {p.productName}
            </p>
            <p className="text-xs" style={{ color: t.textMuted }}>
              {p.category?.categoryName}
            </p>
          </div>
          <p className="text-sm font-bold" style={{ color: t.accent }}>
            ₹{((p.price || 0) * (p.currentStock || 0)).toLocaleString("en-IN")}
          </p>
        </div>
      ))}
  </div>
</div>
      </div>
    </div>
  );
}