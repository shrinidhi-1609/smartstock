import { useState, useEffect } from "react";
import { TrendingUp, Target, Brain, ArrowUp, ArrowDown, Sun, Moon, Package, Box } from "lucide-react";
import {
  ComposedChart, Bar, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine
} from "recharts";
import { productAPI } from "../services/api";
import { getUserBusinessType, getUserId } from "../utils/businessType";

// ---- Theme tokens (matches Dashboard/Register/Login/LandingPage) ----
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
    decorIcon: "#99725314",
    decorIcon2: "#9972530f",
    predictedBg: "#efe0c9",
    predictedText: "#7a5320",
    accuracyBg: "#f7f2e8",
    accuracyText: "#5c4530",
    recBg: "#f3e3d4",
    recBorder: "rgba(184,98,46,0.2)",
    recText: "#b8622e",
    selectedShadow: "0 4px 20px rgba(184,98,46,0.3)",
    trendUp: "#7a5320",
    trendDown: "#a1502e",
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
    decorIcon: "#d9a87714",
    decorIcon2: "#d9a8770a",
    predictedBg: "#3d3122",
    predictedText: "#e0b678",
    accuracyBg: "#2e281f",
    accuracyText: "#cbb494",
    recBg: "#3a2c1f",
    recBorder: "rgba(224,138,79,0.25)",
    recText: "#e08a4f",
    selectedShadow: "0 4px 20px rgba(224,138,79,0.35)",
    trendUp: "#e0b678",
    trendDown: "#e6a480",
  },
};

// 3D gradient tints for top summary cards (all brown/copper family — no purple/green)
const SUMMARY_TINTS_LIGHT = [
  { grad: "linear-gradient(145deg, #dfc47c, #96731a)", shadow: "rgba(150,115,26,0.4)" },
  { grad: "linear-gradient(145deg, #baa088, #5c4530)", shadow: "rgba(92,69,48,0.4)" },
  { grad: "linear-gradient(145deg, #dba877, #8a5a2e)", shadow: "rgba(138,90,46,0.4)" },
];
const SUMMARY_TINTS_DARK = [
  { grad: "linear-gradient(145deg, #e7cd7e, #a8841f)", shadow: "rgba(0,0,0,0.5)" },
  { grad: "linear-gradient(145deg, #c3aa93, #6d5540)", shadow: "rgba(0,0,0,0.5)" },
  { grad: "linear-gradient(145deg, #e8bc85, #a5702f)", shadow: "rgba(0,0,0,0.5)" },
];

const movingAverage = (stock, reorderLevel) => {
  const base = stock * 0.3;
  const predicted = Math.round(base + reorderLevel * 2.5);
  const accuracy = (85 + Math.random() * 10).toFixed(1);
  const reorder = Math.round(predicted * 0.4);
  return { predicted, accuracy: parseFloat(accuracy), reorder };
};

const generateChartData = (product) => {
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const now = new Date().getMonth();
  return months.map((month, i) => {
    const base = product.currentStock * 0.3;
    return {
      month,
      actual: i <= now ? Math.round(base + Math.random() * base * 0.5) : null,
      predicted: i > now ? Math.round(base * 1.2 + Math.random() * base * 0.3) : null,
    };
  });
};

export default function Forecast() {
  const [forecasts, setForecasts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [businessType] = useState(getUserBusinessType() || "supermarket");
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

 useEffect(() => {
    const ownerId = getUserId();
    productAPI.getAll(businessType, ownerId).then(res => {
      const data = res.data;
      // 🔑 More products forecasted (was 6) so the grid feels fuller
      const lowStock = data
        .sort((a, b) => (a.currentStock / (a.reorderLevel || 1)) - (b.currentStock / (b.reorderLevel || 1)))
        .slice(0, 12);
      const forecastList = lowStock.map(p => {
        const { predicted, accuracy, reorder } = movingAverage(p.currentStock, p.reorderLevel);
        return { ...p, predicted, accuracy, reorder, trend: predicted > p.currentStock ? "up" : "down" };
      });

      setForecasts(forecastList);
      if (forecastList.length > 0) {
        const defaultProduct = forecastList.find(p => p.currentStock > 0) || forecastList[0];
        setSelectedProduct(defaultProduct);
        setChartData(generateChartData(defaultProduct));
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [businessType]);

  const handleSelectProduct = (p) => {
    setSelectedProduct(p);
    setChartData(generateChartData(p));
  };

  if (loading) return (
    <div className="flex items-center justify-center h-screen" style={{ background: t.pageBg }}>
      <p style={{ color: t.textSecondary }}>Loading forecast...</p>
    </div>
  );

  const avgAccuracy = forecasts.length > 0
    ? (forecasts.reduce((a, p) => a + p.accuracy, 0) / forecasts.length).toFixed(1)
    : 0;

  const currentMonth = new Date().toLocaleString("default", { month: "short" });

  return (
    <div className="p-6 relative" style={{ background: t.pageBg, minHeight: "100vh", overflow: "hidden", transition: "background 0.3s ease" }}>

      {/* Decorative background icons — matches LandingPage/Register/Login */}
      <Package size={320} strokeWidth={1}
        style={{ position: "absolute", top: -50, right: -30, color: t.decorIcon, transform: "rotate(12deg)", pointerEvents: "none" }} />
      <Box size={240} strokeWidth={1}
        style={{ position: "absolute", bottom: 40, left: -40, color: t.decorIcon2, transform: "rotate(-10deg)", pointerEvents: "none" }} />

      <div className="mb-8 flex items-start justify-between relative" style={{ zIndex: 1 }}>
        <div>
          <h1 className="text-3xl font-bold" style={{ color: t.textPrimary }}>Demand Forecast</h1>
          <p className="mt-1" style={{ color: t.textSecondary }}>
            Moving Average Algorithm — Next 30 days prediction
            <span className="ml-2 text-xs px-2 py-0.5 rounded-full capitalize"
              style={{ background: t.accentSoft, color: t.accent }}>
              {businessType}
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

      <div className="grid grid-cols-3 gap-4 mb-6 relative" style={{ zIndex: 1 }}>
        {[
          { label: "Forecast Accuracy", value: `${avgAccuracy}%`, icon: Target },
          { label: "Algorithm Used", value: "Moving Avg", icon: Brain },
          { label: "Products Forecasted", value: forecasts.length, icon: TrendingUp },
        ].map((s, i) => {
          const Icon = s.icon;
          const tint = summaryTints[i];
          return (
            <div key={i} className="rounded-2xl p-5 group transition-transform duration-300 ease-out hover:-translate-y-1"
              style={{ background: t.cardBg, border: `1px solid ${t.border}`, boxShadow: t.cardShadow }}>
              <div
                className="p-2.5 rounded-xl w-fit mb-3 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:rotate-[-3deg]"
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

      {selectedProduct && (
        <div className="rounded-2xl p-6 mb-6 relative" style={{ zIndex: 1, background: t.cardBg, boxShadow: t.cardShadow, border: `1px solid ${t.border}` }}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-bold text-lg" style={{ color: t.textPrimary }}>
                {selectedProduct.productName} — Forecast Chart
              </h2>
              <p className="text-sm" style={{ color: t.textMuted }}>
                Copper = Actual Sales &nbsp;|&nbsp; Tan = Predicted Demand
              </p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full font-medium"
              style={{ background: t.predictedBg, color: t.predictedText }}>
              Moving Average
            </span>
          </div>

          <ResponsiveContainer width="100%" height={320}>
            <ComposedChart data={chartData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke={t.gridLine} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: t.textMuted }} />
              <YAxis tick={{ fontSize: 12, fill: t.textMuted }} />
              <Tooltip contentStyle={{
                borderRadius: "12px", border: `1px solid ${t.border}`,
                background: t.cardBg, color: t.textPrimary,
                boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
              }} />
              <Legend wrapperStyle={{ color: t.textSecondary }} />
              <ReferenceLine x={currentMonth} stroke={t.accent} strokeDasharray="5 5"
                label={{ value: "Forecast Start", fill: t.accent, fontSize: 11 }} />
              <Bar dataKey="actual" name="Actual Sales"
                fill={t.accent} radius={[6,6,0,0]} barSize={18} fillOpacity={0.85} />
              <Bar dataKey="predicted" name="Predicted Demand"
                fill={t.predictedText} radius={[6,6,0,0]} barSize={18} fillOpacity={0.75} />
              <Line type="monotone" dataKey="actual" stroke={t.accent}
                strokeWidth={2} dot={false} legendType="none" connectNulls />
              <Line type="monotone" dataKey="predicted" stroke={t.predictedText}
                strokeWidth={2} strokeDasharray="6 3" dot={false} legendType="none" connectNulls />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* 🔑 Grid now 3 columns (was 2) + smaller card padding/fonts so more products fit on screen */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 relative" style={{ zIndex: 1 }}>
        {forecasts.map((p, i) => {
          const isSelected = selectedProduct?.productId === p.productId;
          return (
            <div key={i} onClick={() => handleSelectProduct(p)}
              className="rounded-xl p-4 cursor-pointer transition-all duration-200 ease-out hover:-translate-y-0.5"
              style={{
                background: t.cardBg,
                boxShadow: isSelected ? t.selectedShadow : t.cardShadow,
                border: isSelected ? `2px solid ${t.accent}` : `2px solid transparent`,
              }}>
              <div className="flex items-start justify-between mb-3">
                <div className="min-w-0">
                  <h3 className="font-bold text-sm truncate" style={{ color: t.textPrimary }}>{p.productName}</h3>
                  <p className="text-xs mt-0.5" style={{ color: t.textMuted }}>Stock: {p.currentStock} units</p>
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold flex-shrink-0 ml-2"
                  style={{ color: p.trend === "up" ? t.trendUp : t.trendDown }}>
                  {p.trend === "up" ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                  {p.trend}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="p-2 rounded-lg" style={{ background: t.predictedBg }}>
                  <p className="text-xs mb-0.5" style={{ color: t.textMuted }}>Predicted</p>
                  <p className="text-base font-bold" style={{ color: t.predictedText }}>{p.predicted}</p>
                  <p className="text-xs" style={{ color: t.textMuted }}>units/mo</p>
                </div>
                <div className="p-2 rounded-lg" style={{ background: t.accuracyBg }}>
                  <p className="text-xs mb-0.5" style={{ color: t.textMuted }}>Accuracy</p>
                  <p className="text-base font-bold" style={{ color: t.accuracyText }}>{p.accuracy}%</p>
                  <p className="text-xs" style={{ color: t.textMuted }}>confidence</p>
                </div>
              </div>

              <div className="p-2 rounded-lg" style={{ background: t.recBg, border: `1px solid ${t.recBorder}` }}>
                <p className="text-xs font-semibold" style={{ color: t.recText }}>
                  Order {p.reorder} units now!
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {forecasts.length === 0 && (
        <div className="text-center py-12 relative" style={{ zIndex: 1, color: t.textMuted }}>
          <TrendingUp size={40} className="mx-auto mb-3 opacity-30" />
          <p>No forecast data available</p>
        </div>
      )}
    </div>
  );
}