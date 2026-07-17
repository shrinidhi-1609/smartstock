import { useState, useEffect } from "react";
import {
  AlertTriangle, CheckCircle,
  Bell, Clock, Package,
  ShoppingCart, TrendingDown, Zap, X
} from "lucide-react";
import { productAPI } from "../services/api";
import { getUserBusinessType } from "../utils/businessType";

const ALERT_TYPES = {
  LOW_STOCK:  { color: "#ef4444", bg: "#fee2e2", label: "Low Stock" },
  OUT_STOCK:  { color: "#7c3aed", bg: "#ede9fe", label: "Out of Stock" },
  REORDER:    { color: "#3b82f6", bg: "#dbeafe", label: "Reorder Needed" },
  DEMAND:     { color: "#10b981", bg: "#dcfce7", label: "Demand Spike" },
};

export default function Alerts() {
  const [alerts, setAlerts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState("all");

  // Same shared helper as products.js / dashboard.js
  const businessType = getUserBusinessType() || "supermarket";

  useEffect(() => {
    productAPI.getAll()
      .then(res => {
        const allProducts = res.data || [];

        // ⭐ Filter to ONLY the logged-in user's business type
        const products = allProducts.filter(
          p => p.businessType?.toLowerCase() === businessType.toLowerCase()
        );

        // Low stock products → alerts generate பண்ணு
        const generated = [];

        products
          .filter(p => p.currentStock <= p.reorderLevel)
          .slice(0, 20)
          .forEach((p, i) => {
            // Low Stock Alert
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

        // Reorder alerts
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

        setAlerts(generated);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [businessType]);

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
    <div className="flex items-center justify-center h-screen">
      <p className="text-gray-500 text-lg">Loading alerts...</p>
    </div>
  );

  return (
    <div className="p-6" style={{ background: "#f1f5f9", minHeight: "100vh" }}>

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Alerts</h1>
          <p className="text-gray-500 mt-1">
            Real-time stock warnings & notifications
            <span className="ml-2 text-xs bg-blue-100 text-blue-600
              px-2 py-0.5 rounded-full capitalize">
              {businessType}
            </span>
          </p>
        </div>
        {activeCount > 0 && (
          <button onClick={handleResolveAll}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl
              text-white text-sm font-semibold"
            style={{
              background: "linear-gradient(135deg, #10b981, #059669)"
            }}>
            <CheckCircle size={16} /> Resolve All
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "Active Alerts", value: activeCount,
            icon: Bell,
            bg: "linear-gradient(135deg,#ef4444,#b91c1c)" },
          { label: "Critical", value: criticalCount,
            icon: Zap,
            bg: "linear-gradient(135deg,#f59e0b,#d97706)" },
          { label: "Resolved", value: resolvedCount,
            icon: CheckCircle,
            bg: "linear-gradient(135deg,#10b981,#059669)" },
          { label: "Total", value: alerts.length,
            icon: AlertTriangle,
            bg: "linear-gradient(135deg,#3b82f6,#1d4ed8)" },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="rounded-2xl p-5 text-white"
              style={{ background: s.bg,
                       boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}>
              <div className="w-10 h-10 rounded-xl bg-white bg-opacity-20
                flex items-center justify-center mb-3">
                <Icon size={18} className="text-white" />
              </div>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-sm opacity-80 mt-1">{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6">
        {[
          { key: "all",      label: `All (${alerts.length})` },
          { key: "active",   label: `🔴 Active (${activeCount})` },
          { key: "resolved", label: `✅ Resolved (${resolvedCount})` },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold"
            style={{
              background: filter === f.key ? "#1e293b" : "white",
              color: filter === f.key ? "white" : "#64748b",
              boxShadow: "0 4px 20px rgba(0,0,0,0.06)"
            }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Alert List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl"
            style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
            <Bell size={48} className="mx-auto mb-4 text-gray-300" />
            <p className="text-gray-400 text-lg font-medium">
              No alerts!
            </p>
            <p className="text-gray-300 text-sm mt-1">
              All stock levels are healthy ✅
            </p>
          </div>
        ) : filtered.map(alert => {
          const cfg = ALERT_TYPES[alert.type] || ALERT_TYPES.LOW_STOCK;
          return (
            <div key={alert.id}
              className="bg-white rounded-2xl p-5 flex items-center gap-4"
              style={{
                boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
                border: alert.resolved
                  ? "1.5px solid #f1f5f9"
                  : `1.5px solid ${cfg.color}33`,
                opacity: alert.resolved ? 0.65 : 1
              }}>

              {/* Icon */}
              <div className="w-12 h-12 rounded-xl flex items-center
                justify-center flex-shrink-0"
                style={{ background: alert.resolved ? "#f1f5f9" : cfg.bg }}>
                <AlertTriangle size={20}
                  style={{ color: alert.resolved ? "#94a3b8" : cfg.color }} />
              </div>

              {/* Content */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <p className="font-semibold text-gray-800">
                    {alert.product?.length > 30
                      ? alert.product.substring(0, 30) + "..."
                      : alert.product}
                  </p>
                  <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                    style={{
                      background: alert.resolved ? "#f1f5f9" : cfg.bg,
                      color: alert.resolved ? "#94a3b8" : cfg.color
                    }}>
                    {cfg.label}
                  </span>
                  {alert.priority === "critical" && !alert.resolved && (
                    <span className="text-xs px-2 py-0.5 rounded-full
                      font-semibold bg-red-100 text-red-600">
                      CRITICAL
                    </span>
                  )}
                  {alert.resolved && (
                    <span className="text-xs px-2 py-0.5 rounded-full
                      font-semibold bg-green-100 text-green-600">
                      ✓ Resolved
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500">{alert.message}</p>
                <div className="flex items-center gap-1 mt-1">
                  <Clock size={11} className="text-gray-400" />
                  <p className="text-xs text-gray-400">{alert.time}</p>
                  {alert.category && (
                    <span className="text-xs text-gray-300 ml-2">
                      • {alert.category}
                    </span>
                  )}
                </div>
              </div>

              {/* Stock Count */}
              <div className="text-right mr-2 flex-shrink-0">
                <p className="text-2xl font-bold"
                  style={{ color: alert.resolved ? "#94a3b8" : cfg.color }}>
                  {alert.stock}
                </p>
                <p className="text-xs text-gray-400">
                  / {alert.min} min
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-2 flex-shrink-0">
                {!alert.resolved && (
                  <button onClick={() => handleResolve(alert.id)}
                    className="flex items-center gap-1.5 px-3 py-2
                      rounded-xl text-sm font-semibold text-white"
                    style={{
                      background: "linear-gradient(135deg,#10b981,#059669)"
                    }}>
                    <CheckCircle size={14} /> Resolve
                  </button>
                )}
                <button onClick={() => handleDismiss(alert.id)}
                  className="p-2 rounded-xl"
                  style={{ background: "#f1f5f9" }}>
                  <X size={14} style={{ color: "#94a3b8" }} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}