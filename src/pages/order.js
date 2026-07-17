import { useState, useEffect } from "react";
import {
  ClipboardList, CheckCircle,
  Plus, Truck, Package, Box,
  Search, X, Edit2, Trash2, Sun, Moon
} from "lucide-react";
import { productAPI, supplierAPI, orderAPI } from "../services/api";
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
    tableHeadBg: "#f7f0e6",
    rowHoverBg: "#faf5ee",
    inputBg: "#ffffff",
    modalOverlay: "rgba(44,36,32,0.45)",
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
    tableHeadBg: "#2f281f",
    rowHoverBg: "#332b22",
    inputBg: "#2f281f",
    modalOverlay: "rgba(0,0,0,0.6)",
    decorIcon: "#d9a87714",
    decorIcon2: "#d9a8770a",
  },
};

// 3D gradient icon tints for the 4 summary cards (brown/copper family)
const TINTS = {
  light: [
    { grad: "linear-gradient(145deg, #dba877, #8a5a2e)", shadow: "rgba(138,90,46,0.4)" },  // Total Orders
    { grad: "linear-gradient(145deg, #dfc47c, #96731a)", shadow: "rgba(150,115,26,0.4)" },  // In Progress
    { grad: "linear-gradient(145deg, #cdbb98, #8a7355)", shadow: "rgba(138,115,85,0.4)" },  // Delivered
    { grad: "linear-gradient(145deg, #dd9c7c, #a1502e)", shadow: "rgba(161,80,46,0.4)" },   // Total Value
  ],
  dark: [
    { grad: "linear-gradient(145deg, #e8bc85, #a5702f)", shadow: "rgba(0,0,0,0.5)" },
    { grad: "linear-gradient(145deg, #e7cd7e, #a8841f)", shadow: "rgba(0,0,0,0.5)" },
    { grad: "linear-gradient(145deg, #c9b89a, #8a7355)", shadow: "rgba(0,0,0,0.5)" },
    { grad: "linear-gradient(145deg, #e6a480, #b25a34)", shadow: "rgba(0,0,0,0.5)" },
  ],
};

// Order status accents — brown/copper family
const STATUS_TONES = {
  PENDING:   { light: "#96731a", dark: "#e7cd7e" },
  ORDERED:   { light: "#8a5a2e", dark: "#e8bc85" },
  SHIPPED:   { light: "#a1502e", dark: "#e6a480" },
  DELIVERED: { light: "#5a7355", dark: "#a8c9a0" },
  CANCELLED: { light: "#7a2e1c", dark: "#e08a4f" },
};
const STATUS_LABELS = {
  PENDING: "Pending", ORDERED: "Ordered", SHIPPED: "Shipped",
  DELIVERED: "Delivered", CANCELLED: "Cancelled",
};

export default function Orders() {
  const [orders, setOrders]     = useState([]);
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [filter, setFilter]     = useState("ALL");
  const [search, setSearch]     = useState("");
  const [showModal, setModal]   = useState(false);
  const [editOrder, setEdit]    = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [isDark, setIsDark]     = useState(() => {
    try {
      return document.documentElement.getAttribute("data-theme") === "dark";
    } catch {
      return false;
    }
  });
  const [form, setForm]         = useState({
    productId: "", supplierId: "",
    quantity: "", unitPrice: "",
    expectedDate: new Date(Date.now() + 7 * 86400000)
      .toISOString().split("T")[0],
    status: "PENDING"
  });

  const t = isDark ? THEMES.dark : THEMES.light;
  const tints = isDark ? TINTS.dark : TINTS.light;

  const toggleTheme = () => {
    setIsDark(prev => {
      const next = !prev;
      try {
        document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
      } catch {}
      return next;
    });
  };

  const statusStyle = (s) => ({
    bg: t.accentSoft,
    color: isDark ? STATUS_TONES[s]?.dark : STATUS_TONES[s]?.light,
  });

  const businessType = getUserBusinessType() || "supermarket";

  const loadData = () => {
    setLoading(true);
    const ownerId = getUserId();
    Promise.all([
      productAPI.getAll(businessType, ownerId),
      supplierAPI.getAll(),
      orderAPI.getAll(businessType, ownerId)
    ]).then(([prodRes, supRes, orderRes]) => {

      const mappedOrders = (orderRes.data || []).map(o => ({
        id: o.orderId,
        productId: o.productId,
        product: o.productName,
        category: o.category,
        supplierId: o.supplierId,
        supplier: o.supplierName,
        quantity: o.quantityOrdered,
        unitPrice: o.unitPrice,
        total: o.totalCost,
        status: o.status,
        orderedDate: o.orderDate ? o.orderDate.split("T")[0] : "",
        expectedDate: o.expectedDelivery ? o.expectedDelivery.split("T")[0] : "",
      }));
      setOrders(mappedOrders);
      setProducts(Array.isArray(prodRes.data) ? prodRes.data : (prodRes.data?.data || []));
      setSuppliers(Array.isArray(supRes.data) ? supRes.data : (supRes.data?.data || []));
      setLoading(false);
    }).catch(err => {
      console.error("Failed to load orders data:", err);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessType]);

  const filtered = orders.filter(o => {
    const matchFilter = filter === "ALL" || o.status === filter;
    const matchSearch =
      o.product?.toLowerCase().includes(search.toLowerCase()) ||
      o.supplier?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const totalCost    = orders.reduce((a, o) => a + (Number(o.total) || 0), 0);
  const pendingCount = orders.filter(o =>
    ["PENDING","ORDERED","SHIPPED"].includes(o.status)).length;
  const deliveredCount = orders.filter(o => o.status === "DELIVERED").length;

  const resetForm = () => setForm({
    productId: "", supplierId: "",
    quantity: "", unitPrice: "",
    expectedDate: new Date(Date.now() + 7 * 86400000)
      .toISOString().split("T")[0],
    status: "PENDING"
  });

  const handleSave = () => {
    if (!form.productId) { alert("Please select a product"); return; }
    if (!form.supplierId) { alert("Please select a supplier"); return; }
    if (!form.quantity || parseInt(form.quantity) <= 0) { alert("Please enter a valid quantity"); return; }
    if (!form.unitPrice || parseFloat(form.unitPrice) <= 0) { alert("Please enter a valid unit price"); return; }

    setSaving(true);
    const payload = {
      productId: parseInt(form.productId),
      supplierId: parseInt(form.supplierId),
      quantityOrdered: parseInt(form.quantity),
      unitPrice: parseFloat(form.unitPrice),
      expectedDelivery: `${form.expectedDate}T00:00:00`,
      status: form.status
    };

    const request = editOrder
      ? orderAPI.update(editOrder.id, payload)
      : orderAPI.create(payload);

    request.then(() => {
      setModal(false);
      setEdit(null);
      resetForm();
      loadData();
    }).catch(err => {
      console.error("Failed to save order:", err);
      alert("Failed to save order. Please check console for details.");
    }).finally(() => setSaving(false));
  };

  const handleEdit = (o) => {
    setEdit(o);
    setForm({
      productId: o.productId,
      supplierId: o.supplierId,
      quantity: o.quantity,
      unitPrice: o.unitPrice,
      expectedDate: o.expectedDate,
      status: o.status
    });
    setModal(true);
  };

  const handleDelete = (id) => {
    orderAPI.delete(id).then(() => {
      setDeleteId(null);
      loadData();
    }).catch(err => {
      console.error("Failed to delete order:", err);
      alert("Failed to delete order.");
      setDeleteId(null);
    });
  };

  const updateStatus = (id, status) => {
    orderAPI.updateStatus(id, status).then(() => {
      loadData();
    }).catch(err => {
      console.error("Failed to update status:", err);
      alert("Failed to update status.");
    });
  };

  if (loading) return (
    <div className="flex items-center justify-center h-screen" style={{ background: t.pageBg }}>
      <p style={{ color: t.textSecondary }} className="text-lg">Loading orders...</p>
    </div>
  );

  const summaryCards = [
    { label: "Total Orders", value: orders.length, icon: ClipboardList },
    { label: "In Progress", value: pendingCount, icon: Truck },
    { label: "Delivered", value: deliveredCount, icon: CheckCircle },
    { label: "Total Value", value: `₹${totalCost.toLocaleString("en-IN")}`, icon: Package },
  ];

  return (
    <div className="p-6" style={{ background: t.pageBg, minHeight: "100vh", width: "100%", position: "relative", overflowX: "hidden", transition: "background 0.3s ease" }}>

      {/* Decorative background icons — matches Sales/StaffManagement */}
      <Package size={300} strokeWidth={1}
        style={{ position: "absolute", top: -40, right: -20, color: t.decorIcon, transform: "rotate(12deg)", pointerEvents: "none" }} />
      <Box size={220} strokeWidth={1}
        style={{ position: "absolute", bottom: 40, left: -30, color: t.decorIcon2, transform: "rotate(-10deg)", pointerEvents: "none" }} />

      <div className="relative" style={{ zIndex: 1 }}>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: t.textPrimary }}>
            Purchase Orders
          </h1>
          <p className="mt-1" style={{ color: t.textSecondary }}>
            Manage supplier orders
            <span className="ml-2 text-xs px-2 py-0.5 rounded-full capitalize font-medium"
              style={{ background: t.accentSoft, color: t.accent }}>
              {businessType}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => { setEdit(null); resetForm(); setModal(true); }}
            className="flex items-center gap-2 px-5 py-3 rounded-xl
              text-white font-semibold text-sm"
            style={{
              background: `linear-gradient(135deg, ${t.accent}, ${isDark ? "#c26a2f" : "#8a4820"})`,
              boxShadow: `0 8px 25px ${isDark ? "rgba(0,0,0,0.4)" : "rgba(184,98,46,0.3)"}`
            }}>
            <Plus size={18} /> New Order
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

      <div className="rounded-2xl p-4 mb-6 flex gap-4 items-center flex-wrap"
        style={{ background: t.cardBg, boxShadow: t.cardShadow, border: `1px solid ${t.border}` }}>
        <div className="flex items-center gap-2 flex-1 min-w-48">
          <Search size={16} style={{ color: t.textMuted }} />
          <input
            placeholder="Search product or supplier..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 outline-none text-sm bg-transparent"
            style={{ color: t.textPrimary }}
          />
        </div>
        {["ALL", ...Object.keys(STATUS_LABELS)].map(f => {
          const active = filter === f;
          const style = f === "ALL"
            ? { background: active ? t.accent : t.accentSoft, color: active ? "#fff" : t.textSecondary }
            : { background: active ? statusStyle(f).color : t.accentSoft, color: active ? "#fff" : statusStyle(f).color };
          return (
            <button key={f} onClick={() => setFilter(f)}
              className="px-3 py-2 rounded-xl text-xs font-bold transition-colors"
              style={style}>
              {f === "ALL" ? "All" : STATUS_LABELS[f]}
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl overflow-hidden"
        style={{ background: t.cardBg, boxShadow: t.cardShadow, border: `1px solid ${t.border}` }}>
        <table className="w-full">
          <thead>
            <tr style={{ background: t.tableHeadBg }}>
              {["Order ID","Product","Supplier","Qty",
                "Unit Price","Total","Expected","Status","Actions"]
                .map(h => (
                  <th key={h} className="text-left px-5 py-4 text-xs
                    font-semibold uppercase tracking-wider"
                    style={{ color: t.textSecondary, borderBottom: `1px solid ${t.border}` }}>
                    {h}
                  </th>
                ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-16" style={{ color: t.textMuted }}>
                  <ClipboardList size={40} className="mx-auto mb-3" style={{ opacity: 0.3 }} />
                  <p>No orders found</p>
                </td>
              </tr>
            ) : filtered.map((o) => {
              const sc = statusStyle(o.status);
              return (
                <tr key={o.id} className="border-t transition-colors" style={{ borderColor: t.border }}>
                  <td className="px-5 py-4 text-xs font-semibold" style={{ color: t.textMuted }}>
                    #PO-{String(o.id).padStart(4,"0")}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: `linear-gradient(135deg, ${t.accent}, ${isDark ? "#c26a2f" : "#8a4820"})` }}>
                        <Package size={13} className="text-white" />
                      </div>
                      <span className="text-sm font-semibold" style={{ color: t.textPrimary }}>
                        {o.product?.length > 20 ? o.product.substring(0, 20) + "..." : o.product}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-xs" style={{ color: t.textSecondary }}>
                    {o.supplier}
                  </td>
                  <td className="px-5 py-4 font-bold" style={{ color: t.textPrimary }}>
                    {o.quantity}
                  </td>
                  <td className="px-5 py-4 text-sm" style={{ color: t.textSecondary }}>
                    ₹{Number(o.unitPrice)?.toLocaleString("en-IN")}
                  </td>
                  <td className="px-5 py-4 font-bold" style={{ color: t.accent }}>
                    ₹{Number(o.total)?.toLocaleString("en-IN")}
                  </td>
                  <td className="px-5 py-4 text-xs" style={{ color: t.textMuted }}>
                    {o.expectedDate}
                  </td>
                  <td className="px-5 py-4">
                    <select
                      value={o.status}
                      onChange={e => updateStatus(o.id, e.target.value)}
                      className="text-xs font-bold px-2 py-1.5 rounded-xl
                        border-none outline-none cursor-pointer"
                      style={{ background: t.accentSoft, color: sc.color }}>
                      {Object.keys(STATUS_LABELS).map(s => (
                        <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(o)}
                        className="p-1.5 rounded-lg" style={{ background: t.accentSoft }}>
                        <Edit2 size={13} style={{ color: t.accent }} />
                      </button>
                      <button onClick={() => setDeleteId(o.id)}
                        className="p-1.5 rounded-lg"
                        style={{ background: isDark ? "#4a2a1e" : "#f5ded2" }}>
                        <Trash2 size={13} style={{ color: isDark ? "#e79a6a" : "#8a3a24" }} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="px-5 py-3 flex justify-between"
          style={{ background: t.tableHeadBg, borderTop: `1px solid ${t.border}` }}>
          <p className="text-xs" style={{ color: t.textMuted }}>
            Showing {filtered.length} of {orders.length} orders
          </p>
          <p className="text-sm font-bold" style={{ color: t.accent }}>
            Total: ₹{totalCost.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: t.modalOverlay }}>
          <div className="rounded-2xl p-6 w-full max-w-md mx-4"
            style={{ background: t.cardBg, boxShadow: "0 25px 60px rgba(0,0,0,0.25)", border: `1px solid ${t.border}` }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold" style={{ color: t.textPrimary }}>
                {editOrder ? "Edit Order" : "New Purchase Order"}
              </h2>
              <button onClick={() => { setModal(false); setEdit(null); resetForm(); }}>
                <X size={20} style={{ color: t.textMuted }} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: t.textSecondary }}>Product *</label>
                <select
                  value={form.productId}
                  onChange={e => {
                    const p = products.find(x => String(x.productId) === e.target.value);
                    setForm({ ...form, productId: e.target.value, unitPrice: p?.price ?? "" });
                  }}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: t.inputBg, border: `1px solid ${t.border}`, color: t.textPrimary }}>
                  <option value="">-- Select Product --</option>
                  {products.slice(0, 100).map(p => (
                    <option key={p.productId} value={p.productId}>{p.productName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: t.textSecondary }}>Supplier *</label>
                <select
                  value={form.supplierId}
                  onChange={e => setForm({ ...form, supplierId: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: t.inputBg, border: `1px solid ${t.border}`, color: t.textPrimary }}>
                  <option value="">-- Select Supplier --</option>
                  {suppliers.map(s => (
                    <option key={s.supplierId} value={s.supplierId}>{s.supplierName}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: t.textSecondary }}>Quantity *</label>
                  <input type="number"
                    value={form.quantity}
                    onChange={e => setForm({ ...form, quantity: e.target.value })}
                    className="w-full mt-1 px-4 py-2.5 rounded-xl text-sm outline-none"
                    style={{ background: t.inputBg, border: `1px solid ${t.border}`, color: t.textPrimary }}
                    placeholder="0" />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: t.textSecondary }}>Unit Price (₹) *</label>
                  <input type="number"
                    value={form.unitPrice}
                    onChange={e => setForm({ ...form, unitPrice: e.target.value })}
                    className="w-full mt-1 px-4 py-2.5 rounded-xl text-sm outline-none"
                    style={{ background: t.inputBg, border: `1px solid ${t.border}`, color: t.textPrimary }}
                    placeholder="0.00" />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: t.textSecondary }}>Expected Delivery</label>
                <input type="date"
                  value={form.expectedDate}
                  onChange={e => setForm({ ...form, expectedDate: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: t.inputBg, border: `1px solid ${t.border}`, color: t.textPrimary }} />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: t.textSecondary }}>Status</label>
                <select
                  value={form.status}
                  onChange={e => setForm({ ...form, status: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: t.inputBg, border: `1px solid ${t.border}`, color: t.textPrimary }}>
                  {Object.keys(STATUS_LABELS).map(s => (
                    <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                  ))}
                </select>
              </div>

              {form.quantity && form.unitPrice && (
                <div className="p-3 rounded-xl flex justify-between items-center"
                  style={{ background: t.accentSoft, border: `1px solid ${t.border}` }}>
                  <span className="text-sm" style={{ color: t.accent }}>
                    {form.quantity} × ₹{form.unitPrice}
                  </span>
                  <span className="text-lg font-bold" style={{ color: t.accent }}>
                    ₹{(parseInt(form.quantity) * parseFloat(form.unitPrice) || 0).toLocaleString("en-IN")}
                  </span>
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => { setModal(false); setEdit(null); resetForm(); }}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm"
                style={{ border: `1px solid ${t.border}`, color: t.textSecondary }}>
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving}
                className="flex-1 px-4 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-60"
                style={{ background: `linear-gradient(135deg, ${t.accent}, ${isDark ? "#c26a2f" : "#8a4820"})` }}>
                {saving ? "Saving..." : editOrder ? "Update Order" : "Create Order"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: t.modalOverlay }}>
          <div className="rounded-2xl p-6 w-80 text-center"
            style={{ background: t.cardBg, boxShadow: "0 25px 60px rgba(0,0,0,0.25)", border: `1px solid ${t.border}` }}>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: isDark ? "#4a2a1e" : "#f5ded2" }}>
              <Trash2 size={24} style={{ color: isDark ? "#e79a6a" : "#8a3a24" }} />
            </div>
            <h3 className="font-bold mb-2" style={{ color: t.textPrimary }}>
              Delete Order?
            </h3>
            <p className="text-sm mb-6" style={{ color: t.textMuted }}>
              இந்த order delete பண்ணா திரும்ப வராது!
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
                style={{ border: `1px solid ${t.border}`, color: t.textSecondary }}>
                Cancel
              </button>
              <button onClick={() => handleDelete(deleteId)}
                className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold"
                style={{ background: isDark ? "#b25a34" : "#a1502e" }}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}