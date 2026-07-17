import { useState, useEffect } from "react";
import {
  Warehouse, AlertTriangle,
  CheckCircle, TrendingDown,
  Search, RefreshCw
} from "lucide-react";
import { productAPI } from "../services/api";
import { getUserBusinessType } from "../utils/businessType";

export default function Inventory() {
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [filter, setFilter]     = useState("All");

  // Same shared helper as products.js / dashboard.js / alerts.js
  const businessType = getUserBusinessType() || "supermarket";

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = () => {
    setLoading(true);
    productAPI.getAll()
      .then(res => {
        const data = res.data || [];
        setAllProducts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  // ⭐ Filter to ONLY the logged-in user's business type first
  const products = allProducts.filter(
    p => p.businessType?.toLowerCase() === businessType.toLowerCase()
  );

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
    <div className="flex items-center justify-center h-screen">
      <p className="text-gray-500 text-lg">Loading inventory...</p>
    </div>
  );

  return (
    <div className="p-6" style={{ background: "#f1f5f9", minHeight: "100vh" }}>

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Inventory</h1>
          <p className="text-gray-500 mt-1">
            Real-time stock level monitoring
            <span className="ml-2 text-xs bg-blue-100 text-blue-600
              px-2 py-0.5 rounded-full capitalize">
              {businessType}
            </span>
          </p>
        </div>
        <button onClick={fetchInventory}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl
            bg-white text-gray-600 text-sm font-semibold"
          style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Products", value: products.length,
            icon: Warehouse, color: "#3b82f6",
            bg: "linear-gradient(135deg,#3b82f6,#1d4ed8)" },
          { label: "Low Stock", value: lowStock.length,
            icon: AlertTriangle, color: "white",
            bg: "linear-gradient(135deg,#ef4444,#b91c1c)" },
          { label: "In Stock", value: okStock.length,
            icon: CheckCircle, color: "white",
            bg: "linear-gradient(135deg,#10b981,#059669)" },
          { label: "Total Units", value: totalUnits.toLocaleString("en-IN"),
            icon: Warehouse, color: "white",
            bg: "linear-gradient(135deg,#8b5cf6,#6d28d9)" },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="rounded-2xl p-5 text-white"
              style={{ background: s.bg,
                       boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}>
              <div className="w-10 h-10 rounded-xl bg-white bg-opacity-20
                flex items-center justify-center mb-3">
                <Icon size={20} className="text-white" />
              </div>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-sm opacity-80 mt-1">{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* Search + Filter */}
      <div className="bg-white rounded-2xl p-4 mb-6 flex gap-4
        items-center flex-wrap"
        style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
        <div className="flex items-center gap-2 flex-1 min-w-48">
          <Search size={16} className="text-gray-400" />
          <input
            placeholder="Search products..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 outline-none text-sm text-gray-700"
          />
        </div>
        {["All", "Low", "OK"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className="px-4 py-2 rounded-xl text-sm font-semibold"
            style={{
              background: filter === f
                ? f === "Low" ? "#fee2e2"
                : f === "OK" ? "#dcfce7" : "#1e293b"
                : "#f1f5f9",
              color: filter === f
                ? f === "Low" ? "#dc2626"
                : f === "OK" ? "#16a34a" : "white"
                : "#64748b"
            }}>
            {f === "All" ? `All (${products.length})`
             : f === "Low" ? `⚠️ Low (${lowStock.length})`
             : `✅ OK (${okStock.length})`}
          </button>
        ))}
      </div>

      {/* Product Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.slice(0, 60).map(p => {
          const isLow = p.currentStock <= p.reorderLevel;
          const maxStock = Math.max(p.currentStock, p.reorderLevel * 3, 1);
          const percentage = Math.min(
            Math.round((p.currentStock / maxStock) * 100), 100
          );
          const barColor =
            percentage < 25 ? "#ef4444" :
            percentage < 50 ? "#f59e0b" : "#10b981";

          return (
            <div key={p.productId} className="bg-white rounded-2xl p-5"
              style={{
                boxShadow: isLow
                  ? "0 4px 20px rgba(239,68,68,0.15)"
                  : "0 4px 20px rgba(0,0,0,0.06)",
                border: isLow
                  ? "1.5px solid #fecaca"
                  : "1.5px solid transparent"
              }}>

              {/* Card Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center
                    justify-center"
                    style={{
                      background: isLow
                        ? "rgba(239,68,68,0.1)"
                        : "rgba(59,130,246,0.1)"
                    }}>
                    {isLow
                      ? <TrendingDown size={18} style={{ color: "#ef4444" }} />
                      : <Warehouse size={18} style={{ color: "#3b82f6" }} />}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm leading-tight">
                      {p.productName?.length > 25
                        ? p.productName.substring(0, 25) + "..."
                        : p.productName}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {p.category?.categoryName || "General"}
                    </p>
                  </div>
                </div>
                <span className="text-xs px-2 py-1 rounded-full font-semibold flex-shrink-0"
                  style={{
                    background: isLow ? "#fee2e2" : "#dcfce7",
                    color: isLow ? "#dc2626" : "#16a34a"
                  }}>
                  {isLow ? "⚠️ LOW" : "✅ OK"}
                </span>
              </div>

              {/* Stock Number */}
              <div className="flex items-end justify-between mb-3">
                <div>
                  <p className="text-3xl font-bold"
                    style={{ color: isLow ? "#ef4444" : "#1e293b" }}>
                    {p.currentStock}
                  </p>
                  <p className="text-xs text-gray-400">units in stock</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-600">
                    ₹{p.price?.toLocaleString("en-IN")}
                  </p>
                  <p className="text-xs text-gray-400">
                    Min: {p.reorderLevel}
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 rounded-full bg-gray-100">
                <div className="h-2 rounded-full transition-all"
                  style={{
                    width: `${percentage}%`,
                    background: barColor
                  }} />
              </div>
              <div className="flex justify-between mt-1.5">
                <p className="text-xs text-gray-400">
                  {percentage}% capacity
                </p>
                <p className="text-xs font-semibold"
                  style={{ color: isLow ? "#ef4444" : "#10b981" }}>
                  {isLow ? "Reorder Required" : "Sufficient"}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <Warehouse size={48} className="mx-auto mb-3 opacity-20" />
          <p>No products found</p>
        </div>
      )}

      {filtered.length > 60 && (
        <p className="text-center text-gray-400 text-sm mt-6">
          Showing 60 of {filtered.length} items
        </p>
      )}
    </div>
  );
}