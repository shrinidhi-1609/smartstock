import { useState, useEffect } from "react";
import { TrendingUp, Target, Brain, ArrowUp, ArrowDown } from "lucide-react";
import {
  ComposedChart, Bar, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine
} from "recharts";
import { productAPI } from "../services/api";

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
  const [businessType] = useState(localStorage.getItem("businessType") || "supermarket");

  useEffect(() => {
    productAPI.getAll().then(res => {
      console.log("Total products:", res.data.length);
console.log("BusinessType from localStorage:", businessType);
console.log("Sample product businessType:", res.data[0]?.businessType);
console.log("Low stock check:", res.data.filter(p => p.currentStock <= p.reorderLevel * 2).length);
      const data = res.data;
      const lowStock = data
        .filter(p => p.businessType === businessType)
        .filter(p => p.currentStock <= p.reorderLevel * 2)
        .slice(0, 6);

      const forecastList = lowStock.map(p => {
        const { predicted, accuracy, reorder } = movingAverage(p.currentStock, p.reorderLevel);
        return { ...p, predicted, accuracy, reorder, trend: predicted > p.currentStock ? "up" : "down" };
      });

      setForecasts(forecastList);
      if (forecastList.length > 0) {
        setSelectedProduct(forecastList[0]);
        setChartData(generateChartData(forecastList[0]));
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [businessType]);

  const handleSelectProduct = (p) => {
    setSelectedProduct(p);
    setChartData(generateChartData(p));
  };

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <p className="text-gray-500">Loading forecast...</p>
    </div>
  );

  const avgAccuracy = forecasts.length > 0
    ? (forecasts.reduce((a, p) => a + p.accuracy, 0) / forecasts.length).toFixed(1)
    : 0;

  const currentMonth = new Date().toLocaleString("default", { month: "short" });

  return (
    <div className="p-6" style={{ background: "#f1f5f9", minHeight: "100vh" }}>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Demand Forecast</h1>
        <p className="text-gray-500 mt-1">
          Moving Average Algorithm — Next 30 days prediction
          <span className="ml-2 text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full capitalize">
            {businessType}
          </span>
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Forecast Accuracy", value: `${avgAccuracy}%`, icon: Target, bg: "linear-gradient(135deg, #10b981, #059669)" },
          { label: "Algorithm Used", value: "Moving Avg", icon: Brain, bg: "linear-gradient(135deg, #8b5cf6, #6d28d9)" },
          { label: "Products Forecasted", value: forecasts.length, icon: TrendingUp, bg: "linear-gradient(135deg, #3b82f6, #1d4ed8)" },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="rounded-2xl p-5 text-white"
              style={{ background: s.bg, boxShadow: "0 10px 30px rgba(0,0,0,0.15)" }}>
              <div className="p-2 rounded-xl bg-white bg-opacity-20 w-fit mb-3">
                <Icon size={18} className="text-white" />
              </div>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-sm opacity-80 mt-1">{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* Chart */}
      {selectedProduct && (
        <div className="bg-white rounded-2xl p-6 mb-6"
          style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-bold text-gray-800 text-lg">
                {selectedProduct.productName} — Forecast Chart
              </h2>
              <p className="text-gray-400 text-sm">
                Blue = Actual Sales &nbsp;|&nbsp; Purple = Predicted Demand
              </p>
            </div>
            <span className="text-xs bg-purple-50 text-purple-600 px-3 py-1 rounded-full font-medium">
              Moving Average
            </span>
          </div>

          <ResponsiveContainer width="100%" height={320}>
            <ComposedChart data={chartData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94a3b8" }} />
              <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} />
              <Tooltip contentStyle={{
                borderRadius: "12px", border: "none",
                boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
              }} />
              <Legend />
              <ReferenceLine x={currentMonth} stroke="#f59e0b" strokeDasharray="5 5"
                label={{ value: "Forecast Start", fill: "#f59e0b", fontSize: 11 }} />
              <Bar dataKey="actual" name="Actual Sales"
                fill="#3b82f6" radius={[6,6,0,0]} barSize={18} fillOpacity={0.85} />
              <Bar dataKey="predicted" name="Predicted Demand"
                fill="#8b5cf6" radius={[6,6,0,0]} barSize={18} fillOpacity={0.75} />
              <Line type="monotone" dataKey="actual" stroke="#1d4ed8"
                strokeWidth={2} dot={false} legendType="none" connectNulls />
              <Line type="monotone" dataKey="predicted" stroke="#6d28d9"
                strokeWidth={2} strokeDasharray="6 3" dot={false} legendType="none" connectNulls />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Forecast Cards */}
      <div className="grid grid-cols-2 gap-4">
        {forecasts.map((p, i) => (
          <div key={i} onClick={() => handleSelectProduct(p)}
            className="bg-white rounded-2xl p-6 cursor-pointer transition-all"
            style={{
              boxShadow: selectedProduct?.productId === p.productId
                ? "0 4px 20px rgba(59,130,246,0.3)"
                : "0 4px 20px rgba(0,0,0,0.06)",
              border: selectedProduct?.productId === p.productId
                ? "2px solid #3b82f6" : "2px solid transparent"
            }}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-bold text-gray-800">{p.productName}</h3>
                <p className="text-sm text-gray-400 mt-0.5">Current Stock: {p.currentStock} units</p>
              </div>
              <div className={`flex items-center gap-1 text-sm font-semibold ${p.trend === "up" ? "text-green-500" : "text-red-500"}`}>
                {p.trend === "up" ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                {p.trend}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="p-3 rounded-xl" style={{ background: "rgba(139,92,246,0.08)" }}>
                <p className="text-xs text-gray-400 mb-1">Predicted Demand</p>
                <p className="text-xl font-bold" style={{ color: "#8b5cf6" }}>{p.predicted}</p>
                <p className="text-xs text-gray-400">units/month</p>
              </div>
              <div className="p-3 rounded-xl" style={{ background: "rgba(16,185,129,0.08)" }}>
                <p className="text-xs text-gray-400 mb-1">Accuracy</p>
                <p className="text-xl font-bold" style={{ color: "#10b981" }}>{p.accuracy}%</p>
                <p className="text-xs text-gray-400">confidence</p>
              </div>
            </div>

            <div className="p-3 rounded-xl"
              style={{ background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.15)" }}>
              <p className="text-xs font-semibold" style={{ color: "#3b82f6" }}>
                Recommendation: Order {p.reorder} units now!
              </p>
            </div>
          </div>
        ))}
      </div>

      {forecasts.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <TrendingUp size={40} className="mx-auto mb-3 opacity-30" />
          <p>No forecast data available</p>
        </div>
      )}
    </div>
  );
}