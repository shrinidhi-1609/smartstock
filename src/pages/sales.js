import { useState, useEffect } from "react";
import {
  ShoppingCart, TrendingUp,
  IndianRupee, Calendar, Plus, X, Check,
  Sun, Moon, Package, Box
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from "recharts";
import { productAPI } from "../services/api";
import { getUserBusinessType, getUserId } from "../utils/businessType";

// ---- Theme tokens (matches Dashboard/Products/Forecast/Inventory/Register/Login) ----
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
    accentGradient: "linear-gradient(135deg, #cd853f, #a0522d)",
    tableHeadBg: "#f7f0e5",
    rowHoverBg: "#faf3e9",
    inputBg: "#fff",
    inputBorder: "#efe3d4",
    toggleBg: "#f3e3d4",
    toggleIcon: "#b8622e",
    decorIcon: "#99725314",
    decorIcon2: "#9972530f",
    wholesaleBg: "#f3e3d4",
    wholesaleText: "#b8622e",
    walkinBg: "#f7f2e8",
    walkinText: "#8a7454",
    modalOverlay: "rgba(44,36,32,0.45)",
    gridLine: "#f0e6d8",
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
    accentGradient: "linear-gradient(135deg, #e08a4f, #a0522d)",
    tableHeadBg: "#40352a",
    rowHoverBg: "#3d3227",
    inputBg: "#3a2f24",
    inputBorder: "#4a3d2f",
    toggleBg: "#4a3d2f",
    toggleIcon: "#e08a4f",
    decorIcon: "#d9a87714",
    decorIcon2: "#d9a8770a",
    wholesaleBg: "#3a2c1f",
    wholesaleText: "#e0a86c",
    walkinBg: "#3d362b",
    walkinText: "#e8ddc9",
    modalOverlay: "rgba(15,12,9,0.6)",
    gridLine: "#4a3d2f",
  },
};

// 3D gradient tints for the 4 summary cards
const SUMMARY_TINTS_LIGHT = [
  { grad: "linear-gradient(145deg, #dba877, #8a5a2e)", shadow: "rgba(138,90,46,0.4)" },
  { grad: "linear-gradient(145deg, #dd9c7c, #a1502e)", shadow: "rgba(161,80,46,0.4)" },
  { grad: "linear-gradient(145deg, #dfc47c, #96731a)", shadow: "rgba(150,115,26,0.4)" },
  { grad: "linear-gradient(145deg, #baa088, #5c4530)", shadow: "rgba(92,69,48,0.4)" },
];
const SUMMARY_TINTS_DARK = [
  { grad: "linear-gradient(145deg, #e8bc85, #a5702f)", shadow: "rgba(0,0,0,0.5)" },
  { grad: "linear-gradient(145deg, #e6a480, #b25a34)", shadow: "rgba(0,0,0,0.5)" },
  { grad: "linear-gradient(145deg, #e7cd7e, #a8841f)", shadow: "rgba(0,0,0,0.5)" },
  { grad: "linear-gradient(145deg, #c3aa93, #6d5540)", shadow: "rgba(0,0,0,0.5)" },
];

export default function Sales() {
  const [activeTab, setActiveTab] = useState("records");
  const [products, setProducts] = useState([]);
  const [salesRecords, setSalesRecords] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    productId: "", qty: "", customer: "Walk-in"
  });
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

  const businessType = getUserBusinessType() || "supermarket";
  const ownerId = getUserId();

  useEffect(() => {
    productAPI.getAll(businessType, ownerId).then(res => {
      const data = res.data || [];
      setProducts(data);

      const generated = data.slice(0, 20).map((p, i) => ({
        id: i + 1,
        product: p.productName,
        qty: Math.floor(Math.random() * 50 + 5),
        price: p.price,
        total: Math.round(p.price * (Math.floor(Math.random() * 50 + 5))),
        date: new Date(Date.now() - Math.floor(Math.random() * 7) * 86400000)
          .toISOString().split("T")[0],
        customer: i % 3 === 0 ? "Wholesale" : "Walk-in",
      }));
      setSalesRecords(generated);
      setLoading(false);
    }).catch(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessType]);

  const totalRevenue = salesRecords.reduce((a, s) => a + s.total, 0);
  const totalUnits = salesRecords.reduce((a, s) => a + s.qty, 0);

  const categoryMap = {};
  salesRecords.forEach(s => {
    const prod = products.find(p => p.productName === s.product);
    const cat = prod?.category?.categoryName || "Other";
    categoryMap[cat] = (categoryMap[cat] || 0) + s.total;
  });
  const chartData = Object.entries(categoryMap)
    .map(([name, value]) => ({ name, revenue: value }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 8);

  const handleAddSale = () => {
    if (!form.productId || !form.qty) return;
    const prod = products.find(p => p.productId === parseInt(form.productId));
    if (!prod) return;
    const qty = parseInt(form.qty);
    const newSale = {
      id: salesRecords.length + 1,
      product: prod.productName,
      qty,
      price: prod.price,
      total: Math.round(prod.price * qty),
      date: new Date().toISOString().split("T")[0],
      customer: form.customer,
    };
    setSalesRecords([newSale, ...salesRecords]);
    setShowModal(false);
    setForm({ productId: "", qty: "", customer: "Walk-in" });
  };

  if (loading) return (
    <div className="flex items-center justify-center h-screen" style={{ background: t.pageBg }}>
      <p style={{ color: t.textSecondary }}>Loading sales...</p>
    </div>
  );

  return (
    <div className="p-6 relative" style={{ background: t.pageBg, minHeight: "100vh", overflowX: "hidden", transition: "background 0.3s ease" }}>

      {/* Decorative background icons — matches the rest of the app */}
      <Package size={320} strokeWidth={1}
        style={{ position: "absolute", top: -50, right: -30, color: t.decorIcon, transform: "rotate(12deg)", pointerEvents: "none" }} />
      <Box size={240} strokeWidth={1}
        style={{ position: "absolute", bottom: 60, left: -40, color: t.decorIcon2, transform: "rotate(-10deg)", pointerEvents: "none" }} />

      <div className="flex items-center justify-between mb-8 relative" style={{ zIndex: 1 }}>
        <div>
          <h1 className="text-3xl font-bold" style={{ color: t.textPrimary }}>Sales</h1>
          <p className="mt-1" style={{ color: t.textSecondary }}>
            Sales records and analytics
            <span className="ml-2 text-xs px-2 py-0.5 rounded-full capitalize"
              style={{ background: t.accentSoft, color: t.accent }}>
              {businessType}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-xl text-white font-semibold text-sm transition-transform duration-200 hover:-translate-y-0.5"
            style={{ background: t.accentGradient, boxShadow: "0 8px 25px rgba(184,98,46,0.3)" }}>
            <Plus size={18} /> Add Sale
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

      <div className="grid grid-cols-4 gap-4 mb-6 relative" style={{ zIndex: 1 }}>
        {[
          { label: "Total Revenue", icon: IndianRupee, value: `₹${totalRevenue.toLocaleString()}` },
          { label: "Units Sold", icon: ShoppingCart, value: totalUnits },
          { label: "Transactions", icon: Calendar, value: salesRecords.length },
          { label: "Avg Order Value", icon: TrendingUp,
            value: `₹${salesRecords.length ? Math.round(totalRevenue / salesRecords.length).toLocaleString() : 0}` },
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
                <Icon size={18} className="text-white" strokeWidth={2.2} />
              </div>
              <p className="text-2xl font-bold" style={{ color: t.textPrimary }}>{s.value}</p>
              <p className="text-sm mt-1" style={{ color: t.textSecondary }}>{s.label}</p>
            </div>
          );
        })}
      </div>

      <div className="flex gap-2 mb-6 relative" style={{ zIndex: 1 }}>
        {["records", "analytics"].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all"
            style={{
              background: activeTab === tab ? t.accentGradient : t.cardBg,
              color: activeTab === tab ? "white" : t.textSecondary,
              boxShadow: activeTab === tab ? "0 8px 25px rgba(184,98,46,0.3)" : t.cardShadow,
              border: activeTab === tab ? "none" : `1px solid ${t.border}`,
            }}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "records" && (
        <div className="rounded-2xl overflow-hidden relative"
          style={{ background: t.cardBg, boxShadow: t.cardShadow, border: `1px solid ${t.border}`, zIndex: 1 }}>
          <table className="w-full">
            <thead>
              <tr style={{ background: t.tableHeadBg }}>
                {["Product", "Quantity", "Unit Price", "Total", "Date", "Customer"].map(h => (
                  <th key={h} className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wider"
                    style={{ color: t.textSecondary }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {salesRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16" style={{ color: t.textMuted }}>
                    <ShoppingCart size={40} className="mx-auto mb-3 opacity-20" />
                    <p>No sales records found</p>
                  </td>
                </tr>
              ) : salesRecords.map(s => (
                <tr key={s.id} className="transition-colors" style={{ borderTop: `1px solid ${t.border}` }}
                  onMouseEnter={e => e.currentTarget.style.background = t.rowHoverBg}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td className="px-6 py-4 text-sm font-semibold" style={{ color: t.textPrimary }}>{s.product}</td>
                  <td className="px-6 py-4 text-sm" style={{ color: t.textSecondary }}>{s.qty} units</td>
                  <td className="px-6 py-4 text-sm" style={{ color: t.textSecondary }}>₹{s.price?.toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm font-bold" style={{ color: t.accent }}>₹{s.total?.toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm" style={{ color: t.textSecondary }}>{s.date}</td>
                  <td className="px-6 py-4">
                    <span className="text-xs px-2 py-1 rounded-full"
                      style={{
                        background: s.customer === "Wholesale" ? t.wholesaleBg : t.walkinBg,
                        color: s.customer === "Wholesale" ? t.wholesaleText : t.walkinText
                      }}>
                      {s.customer}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === "analytics" && (
        <div className="rounded-2xl p-6 relative"
          style={{ background: t.cardBg, boxShadow: t.cardShadow, border: `1px solid ${t.border}`, zIndex: 1 }}>
          <h2 className="font-bold text-lg mb-6" style={{ color: t.textPrimary }}>
            Revenue by Category
          </h2>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={t.gridLine} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: t.textMuted }} />
              <YAxis tick={{ fontSize: 12, fill: t.textMuted }} />
              <Tooltip
                formatter={(value) => [`₹${value.toLocaleString()}`, "Revenue"]}
                contentStyle={{ borderRadius: "12px", border: `1px solid ${t.border}`, background: t.cardBg, color: t.textPrimary, boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}
              />
              <Legend wrapperStyle={{ color: t.textSecondary }} />
              <Bar dataKey="revenue" name="Revenue (₹)"
                fill={t.accent} radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50"
          style={{ background: t.modalOverlay }}>
          <div className="rounded-2xl p-6 w-full max-w-md mx-4"
            style={{ background: t.cardBg, boxShadow: "0 25px 60px rgba(0,0,0,0.25)", border: `1px solid ${t.border}` }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold" style={{ color: t.textPrimary }}>Add Sale</h2>
              <button onClick={() => setShowModal(false)}>
                <X size={20} style={{ color: t.textMuted }} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: t.textSecondary }}>
                  Product *
                </label>
                <select
                  value={form.productId}
                  onChange={e => setForm({ ...form, productId: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl text-sm outline-none cursor-pointer"
                  style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.textPrimary }}>
                  <option value="">Select Product</option>
                  {products.slice(0, 100).map(p => (
                    <option key={p.productId} value={p.productId}>
                      {p.productName} — ₹{p.price}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: t.textSecondary }}>
                  Quantity *
                </label>
                <input type="number"
                  value={form.qty}
                  onChange={e => setForm({ ...form, qty: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.textPrimary }}
                  placeholder="Enter quantity" />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: t.textSecondary }}>
                  Customer Type
                </label>
                <select
                  value={form.customer}
                  onChange={e => setForm({ ...form, customer: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl text-sm outline-none cursor-pointer"
                  style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.textPrimary }}>
                  <option>Walk-in</option>
                  <option>Wholesale</option>
                  <option>Online</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm"
                style={{ border: `1px solid ${t.border}`, color: t.textSecondary, background: t.cardBg }}>
                Cancel
              </button>
              <button onClick={handleAddSale}
                className="flex-1 px-4 py-2.5 rounded-xl text-white text-sm font-semibold"
                style={{ background: t.accentGradient }}>
                <Check size={16} className="inline mr-1" />
                Save Sale
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}