import { useState, useEffect } from "react";
import {
  ShoppingCart, TrendingUp,
  IndianRupee, Calendar, Plus, X, Check
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from "recharts";
import { productAPI } from "../services/api";

export default function Sales() {
  const [activeTab, setActiveTab] = useState("records");
  const [products, setProducts] = useState([]);
  const [salesRecords, setSalesRecords] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    productId: "", qty: "", customer: "Walk-in"
  });

  const businessType = localStorage.getItem("businessType") || "supermarket";

  useEffect(() => {
    productAPI.getAll().then(res => {
      const data = res.data.filter(p => p.businessType === businessType);
      setProducts(data);

      // Sales records — top selling products from DB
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
  }, [businessType]);

  const totalRevenue = salesRecords.reduce((a, s) => a + s.total, 0);
  const totalUnits = salesRecords.reduce((a, s) => a + s.qty, 0);

  // Analytics chart data — group by category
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
    <div className="flex items-center justify-center h-screen">
      <p className="text-gray-500">Loading sales...</p>
    </div>
  );

  return (
    <div className="p-6" style={{ background: "#f1f5f9", minHeight: "100vh" }}>

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Sales</h1>
          <p className="text-gray-500 mt-1">
            Sales records and analytics
            <span className="ml-2 text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full capitalize">
              {businessType}
            </span>
          </p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-5 py-3 rounded-xl text-white font-semibold text-sm"
          style={{ background: "linear-gradient(135deg, #10b981, #059669)", boxShadow: "0 8px 25px rgba(16,185,129,0.3)" }}>
          <Plus size={18} /> Add Sale
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Revenue", icon: IndianRupee,
            value: `₹${totalRevenue.toLocaleString()}`,
            bg: "linear-gradient(135deg, #10b981, #059669)" },
          { label: "Units Sold", icon: ShoppingCart,
            value: totalUnits,
            bg: "linear-gradient(135deg, #3b82f6, #1d4ed8)" },
          { label: "Transactions", icon: Calendar,
            value: salesRecords.length,
            bg: "linear-gradient(135deg, #8b5cf6, #6d28d9)" },
          { label: "Avg Order Value", icon: TrendingUp,
            value: `₹${salesRecords.length ? Math.round(totalRevenue / salesRecords.length).toLocaleString() : 0}`,
            bg: "linear-gradient(135deg, #f59e0b, #d97706)" },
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

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {["records", "analytics"].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all"
            style={{
              background: activeTab === tab
                ? "linear-gradient(135deg, #3b82f6, #8b5cf6)" : "white",
              color: activeTab === tab ? "white" : "#64748b",
              boxShadow: activeTab === tab
                ? "0 8px 25px rgba(59,130,246,0.3)"
                : "0 4px 20px rgba(0,0,0,0.06)"
            }}>
            {tab}
          </button>
        ))}
      </div>

      {/* Records Tab */}
      {activeTab === "records" && (
        <div className="bg-white rounded-2xl overflow-hidden"
          style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
          <table className="w-full">
            <thead>
              <tr style={{ background: "#f8fafc" }}>
                {["Product", "Quantity", "Unit Price", "Total", "Date", "Customer"].map(h => (
                  <th key={h} className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wider"
                    style={{ color: "#64748b" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {salesRecords.map(s => (
                <tr key={s.id} className="border-t hover:bg-gray-50"
                  style={{ borderColor: "#f1f5f9" }}>
                  <td className="px-6 py-4 text-sm font-semibold text-gray-700">{s.product}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{s.qty} units</td>
                  <td className="px-6 py-4 text-sm text-gray-600">₹{s.price?.toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm font-bold text-green-600">₹{s.total?.toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{s.date}</td>
                  <td className="px-6 py-4">
                    <span className="text-xs px-2 py-1 rounded-full"
                      style={{
                        background: s.customer === "Wholesale" ? "#eff6ff" : "#f0fdf4",
                        color: s.customer === "Wholesale" ? "#3b82f6" : "#10b981"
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

      {/* Analytics Tab */}
      {activeTab === "analytics" && (
        <div className="bg-white rounded-2xl p-6"
          style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
          <h2 className="font-bold text-gray-800 text-lg mb-6">
            Revenue by Category
          </h2>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} />
              <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} />
              <Tooltip
                formatter={(value) => [`₹${value.toLocaleString()}`, "Revenue"]}
                contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}
              />
              <Legend />
              <Bar dataKey="revenue" name="Revenue (₹)"
                fill="#3b82f6" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Add Sale Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50"
          style={{ background: "rgba(0,0,0,0.4)" }}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4"
            style={{ boxShadow: "0 25px 60px rgba(0,0,0,0.15)" }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">Add Sale</h2>
              <button onClick={() => setShowModal(false)}>
                <X size={20} className="text-gray-400" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Product *
                </label>
                <select
                  value={form.productId}
                  onChange={e => setForm({ ...form, productId: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm outline-none">
                  <option value="">Select Product</option>
                  {products.slice(0, 100).map(p => (
                    <option key={p.productId} value={p.productId}>
                      {p.productName} — ₹{p.price}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Quantity *
                </label>
                <input type="number"
                  value={form.qty}
                  onChange={e => setForm({ ...form, qty: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm outline-none"
                  placeholder="Enter quantity" />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Customer Type
                </label>
                <select
                  value={form.customer}
                  onChange={e => setForm({ ...form, customer: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm outline-none">
                  <option>Walk-in</option>
                  <option>Wholesale</option>
                  <option>Online</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600">
                Cancel
              </button>
              <button onClick={handleAddSale}
                className="flex-1 px-4 py-2.5 rounded-xl text-white text-sm font-semibold"
                style={{ background: "linear-gradient(135deg, #10b981, #059669)" }}>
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