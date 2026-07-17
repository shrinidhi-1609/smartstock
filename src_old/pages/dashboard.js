import { useState, useEffect } from "react";
import {
  Package, AlertTriangle, TrendingUp,
  ShoppingCart, IndianRupee, Target,
  ArrowUpRight, ArrowDownRight
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { productAPI } from "../services/api";
import { getUserBusinessType, getUserData } from "../utils/businessType";

const StatCard = ({ icon: Icon, label, value, change, positive, gradient }) => (
  <div className="rounded-2xl p-5 text-white relative overflow-hidden"
    style={{ background: gradient, boxShadow: "0 10px 30px rgba(0,0,0,0.15)" }}>
    <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-10"
      style={{ background: "white", transform: "translate(30%,-30%)" }} />
    <div className="flex items-start justify-between mb-4">
      <div className="p-2 rounded-xl bg-white bg-opacity-20">
        <Icon size={20} className="text-white" />
      </div>
      {change && (
        <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full
          ${positive
            ? "bg-green-400 bg-opacity-20 text-green-100"
            : "bg-red-400 bg-opacity-20 text-red-100"}`}>
          {positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {change}
        </div>
      )}
    </div>
    <p className="text-2xl font-bold mb-1">{value}</p>
    <p className="text-sm opacity-80">{label}</p>
  </div>
);

export default function Dashboard() {
  const [products, setProducts]       = useState([]);
  const [loading, setLoading]         = useState(true);

  // Use SAME shared helper as products.js — reads userData.businessType
  // Falls back to "supermarket" if nothing is stored yet
  const userData = getUserData() || {};
  const businessType = getUserBusinessType() || "supermarket";

  useEffect(() => {
    productAPI.getAll()
      .then(res => {
        setProducts(res.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // ── Derived Stats ──────────────────────────────────────
  const myProducts  = products.filter(p =>
    p.businessType?.toLowerCase() === businessType.toLowerCase()
  );
  const lowStock    = myProducts.filter(p =>
    p.currentStock <= p.reorderLevel
  );
  const totalValue  = myProducts.reduce((a, p) =>
    a + (p.price || 0) * (p.currentStock || 0), 0
  );
  const totalRevenue = myProducts.reduce((a, p) =>
    a + (p.price || 0) * Math.floor(Math.random() * 30 + 5), 0
  );

  // ── Chart Data ─────────────────────────────────────────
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
    <div className="flex items-center justify-center h-screen">
      <p className="text-gray-500 text-lg">Loading dashboard...</p>
    </div>
  );

  return (
    <div className="p-6" style={{ background: "#f1f5f9", minHeight: "100vh" }}>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 mt-1">
          Welcome back, {userData.fullName?.split(" ")[0] || "User"}! —{" "}
          <span className="text-blue-500 font-medium capitalize">
            {userData.companyName || businessType}
          </span>
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        <StatCard icon={Package}
          label="Total Products"
          value={myProducts.length}
          change="+2" positive={true}
          gradient="linear-gradient(135deg, #3b82f6, #1d4ed8)" />
        <StatCard icon={AlertTriangle}
          label="Low Stock"
          value={lowStock.length}
          change={lowStock.length > 0 ? `${lowStock.length} items` : "All OK"}
          positive={lowStock.length === 0}
          gradient="linear-gradient(135deg, #ef4444, #b91c1c)" />
        <StatCard icon={ShoppingCart}
          label="Today Sales"
          value={`₹${Math.floor(totalRevenue / 180).toLocaleString("en-IN")}`}
          change="+8%" positive={true}
          gradient="linear-gradient(135deg, #10b981, #059669)" />
        <StatCard icon={IndianRupee}
          label="Stock Value"
          value={`₹${(totalValue / 100000).toFixed(1)}L`}
          change="+12%" positive={true}
          gradient="linear-gradient(135deg, #8b5cf6, #6d28d9)" />
        <StatCard icon={TrendingUp}
          label="Categories"
          value={new Set(myProducts.map(p => p.category?.categoryName)).size}
          gradient="linear-gradient(135deg, #f59e0b, #d97706)" />
        <StatCard icon={Target}
          label="Forecast Accuracy"
          value="91.5%"
          change="+3%" positive={true}
          gradient="linear-gradient(135deg, #06b6d4, #0284c7)" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

        {/* Sales Trend */}
        <div className="bg-white rounded-2xl p-6"
          style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-bold text-gray-800 text-lg">Sales Trend</h2>
              <p className="text-gray-400 text-sm">Last 6 months overview</p>
            </div>
            <span className="text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded-full font-medium">
              Monthly
            </span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={salesTrendData}>
              <defs>
                <linearGradient id="sales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="orders" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94a3b8" }} />
              <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} />
              <Tooltip contentStyle={{
                borderRadius: "12px", border: "none",
                boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
              }} />
              <Legend />
              <Area type="monotone" dataKey="sales"
                stroke="#3b82f6" fill="url(#sales)"
                strokeWidth={2} name="Sales (₹)" />
              <Area type="monotone" dataKey="orders"
                stroke="#10b981" fill="url(#orders)"
                strokeWidth={2} name="Orders" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Stock Levels */}
        <div className="bg-white rounded-2xl p-6"
          style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-bold text-gray-800 text-lg">Low Stock Items</h2>
              <p className="text-gray-400 text-sm">Current vs Minimum</p>
            </div>
            <span className="text-xs bg-red-50 text-red-600 px-3 py-1 rounded-full font-medium">
              {lowStock.length} Critical
            </span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stockChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name"
                tick={{ fontSize: 9, fill: "#94a3b8" }}
                angle={-20} textAnchor="end" height={50} />
              <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} />
              <Tooltip contentStyle={{
                borderRadius: "12px", border: "none",
                boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
              }} />
              <Bar dataKey="current" name="Current Stock"
                fill="#3b82f6" radius={[6,6,0,0]} />
              <Bar dataKey="minimum" name="Min Stock"
                fill="#fca5a5" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Low Stock List */}
        <div className="bg-white rounded-2xl p-6"
          style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800 text-lg">
               Low Stock Alert
            </h2>
            <span className="bg-red-100 text-red-600 text-xs px-3 py-1 rounded-full font-semibold">
              {lowStock.length} Critical
            </span>
          </div>
          <div className="space-y-3">
            {lowStock.length === 0 ? (
              <p className="text-center text-gray-400 py-8">
                 All products are well stocked!
              </p>
            ) : lowStock.slice(0, 5).map(p => (
              <div key={p.productId}
                className="flex items-center justify-between p-4 rounded-xl"
                style={{ background: "linear-gradient(135deg, #fff1f2, #ffe4e6)" }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-500 flex items-center justify-center">
                    <Package size={16} className="text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700">
                      {p.productName}
                    </p>
                    <p className="text-xs text-gray-400">
                      Min: {p.reorderLevel} units
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-red-600">
                    {p.currentStock}
                  </p>
                  <p className="text-xs text-red-400">units left</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-2xl p-6"
          style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
          <h2 className="font-bold text-gray-800 text-lg mb-4">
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
                  style={{ background: "#f8fafc" }}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm text-white"
                    style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)" }}>
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-700 truncate">
                      {p.productName}
                    </p>
                    <p className="text-xs text-gray-400">
                      {p.category?.categoryName}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-green-600">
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